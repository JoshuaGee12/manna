const supabase = require("../config/supabase");
const readAll = require("../utils/readAll");
const { isMissingTable } = require("./activity");
const { balanceOf, sumAmounts } = require("./loans");

const readTable = (table, columns) =>
  readAll(() => supabase.from(table).select(columns));

// Without the loan tables there are no loans, and the rest must still work.
const readLoanTable = async (table, columns) => {
  const result = await readTable(table, columns);
  return isMissingTable(result.error) ? { data: [], error: null } : result;
};

// How much money each incharge holds. Records without an incharge are added up
// under a null id, so all balances together are the cash on hand.
const readInchargeBalances = async () => {
  const results = await Promise.all([
    readTable("incharges", "id, name"),
    readTable("transactions", "id, type, amount, incharge_id"),
    readLoanTable("loans", "id, amount, incharge_id"),
    readLoanTable("loan_payments", "id, amount, loan_id"),
  ]);
  const error = results.find((result) => result.error)?.error;
  if (error) return { data: null, error };
  const [incharges, transactions, loans, payments] = results.map(({ data }) => data);

  const toBalance = ({ id, name }) => {
    const own = transactions.filter((item) => item.incharge_id === id);
    const lent = loans.filter((loan) => loan.incharge_id === id);
    const lentIds = new Set(lent.map((loan) => loan.id));
    // A payment goes back to the fund the loan came from.
    const paidBack = payments.filter((payment) => lentIds.has(payment.loan_id));

    const income = sumAmounts(own.filter(({ type }) => type === "income"));
    const expenses = sumAmounts(own.filter(({ type }) => type === "expense"));
    const onLoan = balanceOf(sumAmounts(lent), sumAmounts(paidBack));
    return {
      id,
      name,
      income,
      expenses,
      onLoan,
      balance: balanceOf(balanceOf(income, expenses), onLoan),
      records: own.length + lent.length,
    };
  };

  const unassigned = toBalance({ id: null, name: null });
  return {
    data: [
      ...incharges.map(toBalance),
      ...(unassigned.records > 0 ? [unassigned] : []),
    ],
    error: null,
  };
};

module.exports = { readInchargeBalances };
