const supabase = require("../config/supabase");
const { getLastDayOfMonth } = require("../utils/date");
const { saveProfile } = require("../services/accounts");
const {
  compareTransactions,
  describeTransaction,
  logActivity,
} = require("../services/activity");

const WITH_NAMES = "*, categories (name), incharges (name)";

const getTransactions = async (req, res) => {
  const { type, month, year, search, page = 1, limit = 10 } = req.query;

  if (year && !/^\d{4}$/.test(year)) {
    return res.status(400).json({ message: "Enter a year like 2026." });
  }

  const pageNumber = Number(page);
  const pageLimit = Number(limit);

  const from = (pageNumber - 1) * pageLimit;
  const to = from + pageLimit - 1;

  let query = supabase
    .from("transactions")
    .select(
      `
      *,
      categories (
        name,
        type
      ),
      incharges (
        name,
        contact_no
      ),
      recorder:profiles!recorded_by (
        full_name
      )
    `,
      { count: "exact" }
    );

  if (type && type !== "all") {
    query = query.eq("type", type);
  }

  if (year) {
    const startDate = `${year}-${month || "01"}-01`;
    const endDate = month
      ? `${year}-${month}-${getLastDayOfMonth(year, month)}`
      : `${year}-12-31`;

    query = query.gte("transaction_date", startDate).lte("transaction_date", endDate);
  }
  
  if (search) {
    query = query.ilike("description", `%${search}%`);
  }

  const { data, error, count } = await query
    .order("transaction_date", { ascending: false })
    .range(from, to);

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  res.json({
    data,
    pagination: {
      page: pageNumber,
      limit: pageLimit,
      total: count,
      totalPages: Math.ceil(count / pageLimit),
    },
  });
};
const createTransaction = async (req, res) => {
  const {
    type,
    amount,
    category_id,
    description,
    transaction_date,
    payment_method,
    reference_no,
    incharge_id,
  } = req.body;

  const hasProfile = await saveProfile(req.user);

  const { data, error } = await supabase
    .from("transactions")
    .insert([
      {
        type,
        amount,
        category_id,
        description,
        transaction_date,
        payment_method,
        reference_no,
        incharge_id,
        recorded_by: hasProfile ? req.user.id : null,
      },
    ])
    .select(WITH_NAMES);

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  await logActivity(req.user, {
    action: "added",
    itemType: "transaction",
    itemId: data[0].id,
    summary: data[0].description,
    details: describeTransaction(data[0]),
  });
  res.status(201).json(data[0]);
};

const updateTransaction = async (req, res) => {
  const { id } = req.params;

  const {
    type,
    amount,
    category_id,
    description,
    transaction_date,
    payment_method,
    reference_no,
    incharge_id,
  } = req.body;

  const { data: before, error: readError } = await supabase
    .from("transactions")
    .select(WITH_NAMES)
    .eq("id", id)
    .maybeSingle();

  if (readError) {
    return res.status(500).json({ message: readError.message });
  }

  const { data, error } = await supabase
    .from("transactions")
    .update({
      type,
      amount,
      category_id,
      description,
      transaction_date,
      payment_method,
      reference_no,
      incharge_id,
    })
    .eq("id", id)
    .select(WITH_NAMES);

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  if (!before || data.length === 0) {
    return res.status(404).json({ message: "Transaction not found." });
  }

  const changes = compareTransactions(before, data[0]);
  if (Object.keys(changes).length > 0) {
    await logActivity(req.user, {
      action: "changed",
      itemType: "transaction",
      itemId: id,
      summary: data[0].description,
      details: changes,
    });
  }
  res.json(data[0]);
};

const deleteTransaction = async (req, res) => {
  const { id } = req.params;

  const { data, error } = await supabase
    .from("transactions")
    .delete()
    .eq("id", id)
    .select(WITH_NAMES);

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  if (data.length === 0) {
    return res.status(404).json({ message: "Transaction not found." });
  }

  await logActivity(req.user, {
    action: "deleted",
    itemType: "transaction",
    itemId: id,
    summary: data[0].description,
    details: describeTransaction(data[0]),
  });
  res.json({ message: "Transaction deleted successfully" });
};

module.exports = {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};
