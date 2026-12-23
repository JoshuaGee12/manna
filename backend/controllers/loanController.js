const supabase = require("../config/supabase");
const readAll = require("../utils/readAll");
const { isValidDate } = require("../utils/date");
const { LOANS_SETUP_MESSAGE } = require("../utils/setup");
const { saveProfile } = require("../services/accounts");
const { isMissingTable, logActivity } = require("../services/activity");
const { balanceOf, sumAmounts } = require("../services/loans");

const WITH_DETAILS = `
  *,
  incharges (name),
  recorder:profiles!recorded_by (full_name),
  loan_payments (
    id, amount, payment_date, payment_method, created_at,
    recorder:profiles!recorded_by (full_name)
  )
`;

// Postgres error codes.
// Which of these comes back depends on the Postgres version.
const STILL_LINKED = ["23001", "23503"];
const RULE_BROKEN = "23514";

const PAYMENT_TOO_BIG = "The payment is more than the balance.";

const fail = (res, error) =>
  isMissingTable(error)
    ? res.status(503).json({ message: LOANS_SETUP_MESSAGE })
    : res.status(500).json({ message: error.message });

const isValidAmount = (amount) => amount >= 0.01 && amount < 1e12;

// Payments oldest first, with what is paid and what is left.
const toLoan = ({ loan_payments: rows, ...loan }) => {
  const payments = [...rows].sort(
    (a, b) =>
      a.payment_date.localeCompare(b.payment_date) ||
      a.created_at.localeCompare(b.created_at),
  );
  const paid = sumAmounts(payments);
  return { ...loan, payments, paid, balance: balanceOf(loan.amount, paid) };
};

const readLoan = async (id) => {
  const { data, error } = await supabase
    .from("loans")
    .select(WITH_DETAILS)
    .eq("id", id)
    .maybeSingle();
  return { loan: data && toLoan(data), error };
};

const getLoans = async (req, res) => {
  const { data, error } = await readAll(() =>
    supabase
      .from("loans")
      .select(WITH_DETAILS)
      .order("loan_date", { ascending: false }),
  );
  if (error) return fail(res, error);
  res.json(data.map(toLoan));
};

const createLoan = async (req, res) => {
  const { loan_date, incharge_id, payment_method } = req.body || {};
  const borrower = String(req.body?.borrower || "").trim();
  const purpose = String(req.body?.purpose || "").trim() || null;
  const amount = Number(req.body?.amount);

  const problem =
    (!borrower && "Enter the borrower's name.") ||
    (!isValidAmount(amount) && "Enter an amount above zero.") ||
    (!isValidDate(loan_date) && "Choose the date of the loan.") ||
    (!incharge_id && "Choose the incharge whose fund is lent.");
  if (problem) return res.status(400).json({ message: problem });

  const hasProfile = await saveProfile(req.user);
  const { data, error } = await supabase
    .from("loans")
    .insert({
      borrower,
      amount,
      loan_date,
      incharge_id,
      payment_method,
      purpose,
      recorded_by: hasProfile ? req.user.id : null,
    })
    .select("*, incharges (name)")
    .single();
  if (error) return fail(res, error);

  await logActivity(req.user, {
    action: "added",
    itemType: "loan",
    itemId: data.id,
    summary: borrower,
    details: {
      Amount: Number(data.amount),
      Date: loan_date,
      Incharge: data.incharges?.name || null,
      Payment: payment_method || null,
      Purpose: purpose,
    },
  });
  res.status(201).json(data);
};

const deleteLoan = async (req, res) => {
  const { id } = req.params;
  const { data, error } = await supabase
    .from("loans")
    .delete()
    .eq("id", id)
    .select("*, incharges (name)")
    .maybeSingle();

  if (STILL_LINKED.includes(error?.code)) {
    return res
      .status(409)
      .json({ message: "This loan has payments, so it can't be deleted." });
  }
  if (error) return fail(res, error);
  if (!data) return res.status(404).json({ message: "Loan not found." });

  await logActivity(req.user, {
    action: "deleted",
    itemType: "loan",
    itemId: id,
    summary: data.borrower,
    details: {
      Amount: Number(data.amount),
      Date: data.loan_date,
      Incharge: data.incharges?.name || null,
      Payment: data.payment_method,
      Purpose: data.purpose,
    },
  });
  res.json({ message: "Loan deleted." });
};

// Answers with the whole loan, so the page can show the new balance at once.
const addPayment = async (req, res) => {
  const { id } = req.params;
  const { payment_date, payment_method } = req.body || {};
  const amount = Number(req.body?.amount);

  if (!isValidAmount(amount)) {
    return res.status(400).json({ message: "Enter an amount above zero." });
  }
  if (!isValidDate(payment_date)) {
    return res.status(400).json({ message: "Choose the date of the payment." });
  }

  const before = await readLoan(id);
  if (before.error) return fail(res, before.error);
  if (!before.loan) return res.status(404).json({ message: "Loan not found." });
  if (payment_date < before.loan.loan_date) {
    return res
      .status(400)
      .json({ message: "The payment can't be dated before the loan." });
  }

  const hasProfile = await saveProfile(req.user);
  // The database refuses more than the balance.
  const { error } = await supabase.from("loan_payments").insert({
    loan_id: id,
    amount,
    payment_date,
    payment_method,
    recorded_by: hasProfile ? req.user.id : null,
  });
  if (error?.code === RULE_BROKEN) {
    return res.status(400).json({ message: PAYMENT_TOO_BIG });
  }
  if (error) return fail(res, error);

  const after = await readLoan(id);
  await logActivity(req.user, {
    action: "added",
    itemType: "loan payment",
    itemId: id,
    summary: before.loan.borrower,
    details: {
      Amount: amount,
      Date: payment_date,
      Payment: payment_method || null,
      "Balance left": after.loan?.balance ?? null,
    },
  });
  if (after.error) return fail(res, after.error);
  res.status(201).json(after.loan);
};

// For a payment recorded by mistake.
const deletePayment = async (req, res) => {
  const { id, paymentId } = req.params;
  const { data, error } = await supabase
    .from("loan_payments")
    .delete()
    .eq("id", paymentId)
    .eq("loan_id", id)
    .select()
    .maybeSingle();
  if (error) return fail(res, error);
  if (!data) return res.status(404).json({ message: "Payment not found." });

  const after = await readLoan(id);
  await logActivity(req.user, {
    action: "deleted",
    itemType: "loan payment",
    itemId: id,
    summary: after.loan?.borrower,
    details: {
      Amount: Number(data.amount),
      Date: data.payment_date,
      Payment: data.payment_method,
      "Balance left": after.loan?.balance ?? null,
    },
  });
  if (after.error) return fail(res, after.error);
  res.json(after.loan);
};

module.exports = { getLoans, createLoan, deleteLoan, addPayment, deletePayment };
