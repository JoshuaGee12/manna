const supabase = require("../config/supabase");
const { getLastDayOfMonth } = require("../utils/date");
const readAll = require("../utils/readAll");
const { SETUP_MESSAGE } = require("../utils/setup");
const { isMissingTable, logActivity } = require("../services/activity");

const fail = (res, error) =>
  isMissingTable(error)
    ? res.status(503).json({ message: SETUP_MESSAGE })
    : res.status(500).json({ message: error.message });

// A limit applies to every month, until it is changed.
const getBudgets = async (req, res) => {
  const { month, year } = req.query;
  if (!/^(0[1-9]|1[0-2])$/.test(month) || !/^\d{4}$/.test(year)) {
    return res.status(400).json({ message: "Choose a month and a year." });
  }

  const [categories, budgets, expenses] = await Promise.all([
    supabase.from("categories").select("id, name").eq("type", "expense").order("name"),
    supabase.from("budgets").select("category_id, amount"),
    readAll(() =>
      supabase
        .from("transactions")
        .select("id, category_id, amount")
        .eq("type", "expense")
        .gte("transaction_date", `${year}-${month}-01`)
        .lte("transaction_date", `${year}-${month}-${getLastDayOfMonth(year, month)}`),
    ),
  ]);
  const error = budgets.error || categories.error || expenses.error;
  if (error) return fail(res, error);

  res.json(
    categories.data.map(({ id, name }) => {
      const budget = budgets.data.find((item) => item.category_id === id);
      return {
        category_id: id,
        name,
        limit: budget ? Number(budget.amount) : null,
        spent: expenses.data
          .filter((item) => item.category_id === id)
          .reduce((sum, item) => sum + Number(item.amount), 0),
      };
    }),
  );
};

// Sets the monthly limit of a category. An empty amount removes it.
const saveBudget = async (req, res) => {
  const { categoryId } = req.params;
  const value = req.body?.amount;
  const amount = value === null || value === "" ? null : Number(value);
  if (value === undefined || (amount !== null && !(amount > 0 && amount < 1e12))) {
    return res.status(400).json({ message: "Enter an amount above zero." });
  }

  const [category, before] = await Promise.all([
    supabase.from("categories").select("name, type").eq("id", categoryId).maybeSingle(),
    supabase.from("budgets").select("amount").eq("category_id", categoryId).maybeSingle(),
  ]);
  if (category.error || before.error) return fail(res, before.error || category.error);
  if (category.data?.type !== "expense") {
    return res.status(404).json({ message: "Category not found." });
  }

  const { error } =
    amount === null
      ? await supabase.from("budgets").delete().eq("category_id", categoryId)
      : await supabase
          .from("budgets")
          .upsert({ category_id: categoryId, amount }, { onConflict: "category_id" });
  if (error) return fail(res, error);

  const previous = before.data ? Number(before.data.amount) : null;
  if (previous !== amount) {
    await logActivity(req.user, {
      action: "changed",
      itemType: "budget",
      itemId: categoryId,
      summary: category.data.name,
      details: { "Monthly limit": { from: previous, to: amount } },
    });
  }
  res.json({ category_id: categoryId, limit: amount });
};

module.exports = { getBudgets, saveBudget };
