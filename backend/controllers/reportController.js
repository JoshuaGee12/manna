const supabase = require("../config/supabase");

const getDashboardSummary = async (req, res) => {
  const { data, error } = await supabase
    .from("transactions")
    .select("type, amount, transaction_date");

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
  const endDate = `${year}-${month}-31`;

  const { data, error } = await supabase
    .from("transactions")
    .select("type, amount, transaction_date")
    .gte("transaction_date", startDate)
    .lte("transaction_date", endDate);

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
  });
};

const getYearlyReport = async (req, res) => {
  const { year } = req.query;

  const startDate = `${year}-01-01`;
  const endDate = `${year}-12-31`;

  const { data, error } = await supabase
    .from("transactions")
    .select("type, amount, transaction_date")
    .gte("transaction_date", startDate)
    .lte("transaction_date", endDate);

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
  const year = "2026";

  const startDate = `${year}-01-01`;
  const endDate = `${year}-12-31`;

  const { data, error } = await supabase
    .from("transactions")
    .select("type, amount, transaction_date")
    .gte("transaction_date", startDate)
    .lte("transaction_date", endDate);

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  const monthlyBreakdown = Array.from({ length: 12 }, (_, index) => {
    const month = index + 1;

    const monthTransactions = data.filter((item) => {
      const transactionMonth =
        new Date(item.transaction_date).getMonth() + 1;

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

module.exports = {
  getDashboardSummary,
  getMonthlyReport,
  getYearlyReport,
  getDashboardChart,
};