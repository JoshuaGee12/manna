const supabase = require("../config/supabase");
const { getLastDayOfMonth } = require("../utils/date");
const readAll = require("../utils/readAll");

const groupByCategory = (items) => {
  return items.reduce((acc, item) => {
    const categoryName = item.categories?.name || "Uncategorized";

    if (!acc[categoryName]) {
      acc[categoryName] = {
        category: categoryName,
        total: 0,
        transactions: [],
      };
    }

    acc[categoryName].total += Number(item.amount);
    acc[categoryName].transactions.push(item);

    return acc;
  }, {});
};

// Largest first, without the transactions themselves.
const totalsByCategory = (items) =>
  Object.values(groupByCategory(items))
    .map(({ category, total }) => ({ category, total }))
    .sort((a, b) => b.total - a.total);

const getDashboardSummary = async (req, res) => {
  const { data, error } = await readAll(() =>
    supabase
      .from("transactions")
      .select("type, amount, transaction_date"),
  );

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  const totalIncome = data
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const totalExpenses = data
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const balance = totalIncome - totalExpenses;

  res.json({
    totalIncome,
    totalExpenses,
    balance,
    totalTransactions: data.length,
  });
};
const getMonthlyReport = async (req, res) => {
  const { month, year } = req.query;

  const startDate = `${year}-${month}-01`;
  const endDate = `${year}-${month}-${getLastDayOfMonth(year, month)}`;

  const { data, error } = await readAll(() =>
    supabase
      .from("transactions")
      .select("type, amount, transaction_date, categories (name)")
      .gte("transaction_date", startDate)
      .lte("transaction_date", endDate),
  );

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  const totalIncome = data
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const totalExpenses = data
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  res.json({
    month,
    year,
    totalIncome,
    totalExpenses,
    balance: totalIncome - totalExpenses,
    totalTransactions: data.length,
    incomeByCategory: totalsByCategory(
      data.filter((item) => item.type === "income"),
    ),
    expensesByCategory: totalsByCategory(
      data.filter((item) => item.type === "expense"),
    ),
  });
};

const getYearlyReport = async (req, res) => {
  const { year } = req.query;

  const startDate = `${year}-01-01`;
  const endDate = `${year}-12-31`;

  const { data, error } = await readAll(() =>
    supabase
      .from("transactions")
      .select("type, amount, transaction_date")
      .gte("transaction_date", startDate)
      .lte("transaction_date", endDate),
  );

  if (error) {
    return res.status(500).json({ message: error.message });
  }
  const totalIncome = data
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const totalExpenses = data
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const monthlyBreakdown = Array.from({ length: 12 }, (_, index) => {
    const month = index + 1;

    const monthTransactions = data.filter((item) => {
      const transactionMonth = new Date(item.transaction_date).getMonth() + 1;
      return transactionMonth === month;
    });

    const income = monthTransactions
      .filter((item) => item.type === "income")
      .reduce((sum, item) => sum + Number(item.amount), 0);

    const expenses = monthTransactions
      .filter((item) => item.type === "expense")
      .reduce((sum, item) => sum + Number(item.amount), 0);

    return {
      month,
      income,
      expenses,
      balance: income - expenses,
    };
  });

  res.json({
    year,
    totalIncome,
    totalExpenses,
    balance: totalIncome - totalExpenses,
    totalTransactions: data.length,
    monthlyBreakdown,
  });
};
const getDashboardChart = async (req, res) => {
  const year = new Date().getFullYear();

  const startDate = `${year}-01-01`;
  const endDate = `${year}-12-31`;

  const { data, error } = await readAll(() =>
    supabase
      .from("transactions")
      .select("type, amount, transaction_date")
      .gte("transaction_date", startDate)
      .lte("transaction_date", endDate),
  );

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  const monthlyBreakdown = Array.from({ length: 12 }, (_, index) => {
    const month = index + 1;

    const monthTransactions = data.filter((item) => {
      const transactionMonth = new Date(item.transaction_date).getMonth() + 1;

      return transactionMonth === month;
    });

    const income = monthTransactions
      .filter((item) => item.type === "income")
      .reduce((sum, item) => sum + Number(item.amount), 0);

    const expenses = monthTransactions
      .filter((item) => item.type === "expense")
      .reduce((sum, item) => sum + Number(item.amount), 0);

    return {
      month,
      income,
      expenses,
    };
  });

  res.json(monthlyBreakdown);
};
const getDetailedInchargeReport = async (req, res) => {
  const { incharge_id, month, year } = req.query;
  const { data: inchargeData, error: inchargeError } = await supabase
    .from("incharges")
    .select("name")
    .eq("id", incharge_id)
    .single();

  if (inchargeError) {
    return res.status(500).json({ message: inchargeError.message });
  }
  if (!incharge_id || !year) {
    return res.status(400).json({
      message: "incharge_id and year are required",
    });
  }

  let startDate;
  let endDate;

  if (month && month !== "all") {
    startDate = `${year}-${month}-01`;
    endDate = `${year}-${month}-${getLastDayOfMonth(year, month)}`;
  } else {
    startDate = `${year}-01-01`;
    endDate = `${year}-12-31`;
  }

  const { data, error } = await readAll(() =>
    supabase
      .from("transactions")
      .select(
        `
        id,
        type,
        amount,
        description,
        transaction_date,
        payment_method,
        reference_no,
        categories (
          name,
          type
        ),
        incharges (
          name
        )
      `,
      )
      .eq("incharge_id", incharge_id)
      .gte("transaction_date", startDate)
      .lte("transaction_date", endDate)
      .order("transaction_date", { ascending: true }),
  );

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  const incomeTransactions = data.filter((item) => item.type === "income");
  const expenseTransactions = data.filter((item) => item.type === "expense");

  const incomeByCategory = Object.values(groupByCategory(incomeTransactions));
  const expensesByCategory = Object.values(
    groupByCategory(expenseTransactions),
  );

  const totalIncome = incomeTransactions.reduce(
    (sum, item) => sum + Number(item.amount),
    0,
  );

  const totalExpenses = expenseTransactions.reduce(
    (sum, item) => sum + Number(item.amount),
    0,
  );

  res.json({
    incharge: inchargeData.name,
    month,
    year,
    totalIncome,
    totalExpenses,
    balance: totalIncome - totalExpenses,
    incomeByCategory,
    expensesByCategory,
  });
};

module.exports = {
  getDashboardSummary,
  getMonthlyReport,
  getYearlyReport,
  getDashboardChart,
  getDetailedInchargeReport,
};
