// Shown until the new tables exist in Supabase.
const setupMessage = (file) =>
  `This is not set up yet. Run backend/migrations/${file} in Supabase.`;

const SETUP_MESSAGE = setupMessage("2026-12-23_trash_and_budgets.sql");
const LOANS_SETUP_MESSAGE = setupMessage("2026-12-23_member_loans.sql");

module.exports = { SETUP_MESSAGE, LOANS_SETUP_MESSAGE };
