const supabase = require("../config/supabase");
const { getLastDayOfMonth, isValidDate } = require("../utils/date");
const readAll = require("../utils/readAll");
const { SETUP_MESSAGE } = require("../utils/setup");
const { moveToTrash } = require("../services/trash");
const { saveProfile } = require("../services/accounts");
const {
  compareTransactions,
  describeTransaction,
  isMissingTable,
  logActivity,
} = require("../services/activity");

const WITH_NAMES = "*, categories (name), incharges (name)";

const WITH_DETAILS = `
  *,
  categories (name, type),
  incharges (name, contact_no),
  recorder:profiles!recorded_by (full_name)
`;

const isValidYear = (year) => !year || /^\d{4}$/.test(year);

// Says what is wrong with the filters, or nothing when they are fine.
const findFilterProblem = ({ year, from, to }) => {
  if (!isValidYear(year)) return "Enter a year like 2026.";
  if ((from || to) && !(isValidDate(from) && isValidDate(to))) {
    return "Enter dates like 2026-12-05.";
  }
  return null;
};

// from and to are dates, both included. They are used instead of month and year.
const filterTransactions = (
  query,
  { type, month, year, from, to, search },
) => {
  let filtered = query;

  if (type && type !== "all") {
    filtered = filtered.eq("type", type);
  }

  if (from) {
    filtered = filtered
      .gte("transaction_date", from)
      .lte("transaction_date", to);
  } else if (year) {
    const startDate = `${year}-${month || "01"}-01`;
    const endDate = month
      ? `${year}-${month}-${getLastDayOfMonth(year, month)}`
      : `${year}-12-31`;

    filtered = filtered
      .gte("transaction_date", startDate)
      .lte("transaction_date", endDate);
  }

  if (search) {
    filtered = filtered.ilike("description", `%${search}%`);
  }

  return filtered;
};

const getTransactions = async (req, res) => {
  const { page = 1, limit = 10 } = req.query;

  const problem = findFilterProblem(req.query);
  if (problem) {
    return res.status(400).json({ message: problem });
  }

  const pageNumber = Number(page);
  const pageLimit = Number(limit);

  const from = (pageNumber - 1) * pageLimit;
  const to = from + pageLimit - 1;

  const { data, error, count } = await filterTransactions(
    supabase.from("transactions").select(WITH_DETAILS, { count: "exact" }),
    req.query,
  )
    .order("transaction_date", { ascending: false })
    // Without this, records of the same day could repeat or go missing between pages.
    .order("id")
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

// Every matching transaction, oldest first, for the Excel file.
const exportTransactions = async (req, res) => {
  const problem = findFilterProblem(req.query);
  if (problem) {
    return res.status(400).json({ message: problem });
  }

  const { data, error } = await readAll(() =>
    filterTransactions(
      supabase.from("transactions").select(WITH_DETAILS),
      req.query,
    ).order("transaction_date"),
  );

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  res.json(data);
};

const INCHARGE_MESSAGE = "Choose an incharge.";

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

  if (!incharge_id) {
    return res.status(400).json({ message: INCHARGE_MESSAGE });
  }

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

  if (!incharge_id) {
    return res.status(400).json({ message: INCHARGE_MESSAGE });
  }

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

  const { data: transaction, error: readError } = await supabase
    .from("transactions")
    .select(WITH_NAMES)
    .eq("id", id)
    .maybeSingle();

  if (readError) {
    return res.status(500).json({ message: readError.message });
  }

  if (!transaction) {
    return res.status(404).json({ message: "Transaction not found." });
  }

  const { error } = await moveToTrash(req.user, transaction);

  if (isMissingTable(error)) {
    return res.status(503).json({ message: SETUP_MESSAGE });
  }

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  await logActivity(req.user, {
    action: "deleted",
    itemType: "transaction",
    itemId: id,
    summary: transaction.description,
    details: describeTransaction(transaction),
  });
  res.json({ message: "Transaction deleted successfully" });
};

module.exports = {
  getTransactions,
  exportTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};
