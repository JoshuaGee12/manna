const supabase = require("../config/supabase");
const { isMissingTable } = require("../services/activity");

const PAGE_SIZE = 20;

const getActivity = async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const from = (page - 1) * PAGE_SIZE;

  const { data, count, error } = await supabase
    .from("activity_log")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .order("id")
    .range(from, from + PAGE_SIZE - 1);

  if (isMissingTable(error)) {
    return res.status(503).json({
      message:
        "History is not set up yet. Run backend/migrations/2026-12-23_activity_log.sql in Supabase.",
    });
  }
  if (error) return res.status(500).json({ message: error.message });

  res.json({
    data,
    pagination: { page, total: count, totalPages: Math.ceil(count / PAGE_SIZE) },
  });
};

module.exports = { getActivity };
