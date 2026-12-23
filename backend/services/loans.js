const supabase = require("../config/supabase");
const readAll = require("../utils/readAll");
const { isMissingTable } = require("./activity");

// Adds in whole centavos, so 0.1 + 0.2 is exactly 0.3.
const toCentavos = (amount) => Math.round(Number(amount) * 100);
const sumAmounts = (rows) =>
  rows.reduce((sum, row) => sum + toCentavos(row.amount), 0) / 100;

const balanceOf = (amount, paid) => (toCentavos(amount) - toCentavos(paid)) / 100;

// Everything lent and not paid back yet.
const readTotalOnLoan = async () => {
  const [loans, payments] = await Promise.all(
    ["loans", "loan_payments"].map((table) =>
      readAll(() => supabase.from(table).select("id, amount")),
    ),
  );
  const error = loans.error || payments.error;
  // Without the tables there are no loans, and the Dashboard must still work.
  if (isMissingTable(error)) return { data: 0, error: null };
  if (error) return { data: null, error };
  return {
    data: balanceOf(sumAmounts(loans.data), sumAmounts(payments.data)),
    error: null,
  };
};

module.exports = { balanceOf, readTotalOnLoan, sumAmounts };
