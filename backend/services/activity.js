const supabase = require("../config/supabase");
const { getName } = require("../utils/roles");

// Supabase's answer when migrations/2026-12-23_activity_log.sql was not run.
const isMissingTable = (error) => error?.code === "PGRST205" || error?.code === "42P01";

// Writes one line of history. The change itself is already saved by now, so a
// problem here is reported in the server log instead of failing the request.
const logActivity = async (user, { action, itemType, itemId, summary, details }) => {
  const { error } = await supabase.from("activity_log").insert({
    user_id: user.id,
    user_name: getName(user),
    action,
    item_type: itemType,
    item_id: itemId,
    summary,
    details: details || null,
  });
  if (error) console.error(`Activity not recorded (${action} ${itemType}):`, error.message);
};

const TRANSACTION_FIELDS = {
  Type: (row) => row.type,
  Amount: (row) => Number(row.amount),
  Category: (row) => row.categories?.name,
  Date: (row) => row.transaction_date,
  Description: (row) => row.description,
  Incharge: (row) => row.incharges?.name,
  Payment: (row) => row.payment_method,
  Reference: (row) => row.reference_no,
};

const describeTransaction = (row) =>
  Object.fromEntries(
    Object.entries(TRANSACTION_FIELDS).map(([label, read]) => [label, read(row) || null]),
  );

// Lists only the fields that differ, as { label: { from, to } }.
const compareTransactions = (before, after) => {
  const from = describeTransaction(before);
  const to = describeTransaction(after);
  return Object.fromEntries(
    Object.keys(from)
      .filter((label) => from[label] !== to[label])
      .map((label) => [label, { from: from[label], to: to[label] }]),
  );
};

module.exports = { compareTransactions, describeTransaction, isMissingTable, logActivity };
