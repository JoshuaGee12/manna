const supabase = require("../config/supabase");

const getTransactions = async (req, res) => {
  const { type, month, year, search } = req.query;

  let query = supabase
    .from("transactions")
    .select(`
      *,
      categories (
        name,
        type
      )
    `)
    .order("transaction_date", { ascending: false });

  if (type && type !== "all") {
    query = query.eq("type", type);
  }

  if (month && year) {
    const startDate = `${year}-${month}-01`;
    const endDate = `${year}-${month}-31`;

    query = query
      .gte("transaction_date", startDate)
      .lte("transaction_date", endDate);
  }

  if (search) {
    query = query.ilike("description", `%${search}%`);
  }

  const { data, error } = await query;

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  res.json(data);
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
  } = req.body;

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
      },
    ])
    .select();

  if (error) {
    return res.status(500).json({ message: error.message });
  }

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
  } = req.body;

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
    })
    .eq("id", id)
    .select();

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  res.json(data[0]);
};

const deleteTransaction = async (req, res) => {
  const { id } = req.params;

  const { error } = await supabase
    .from("transactions")
    .delete()
    .eq("id", id);

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  res.json({ message: "Transaction deleted successfully" });
};

module.exports = {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};