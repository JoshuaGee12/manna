const supabase = require("../config/supabase");
const { logActivity, isMissingTable, describeTransaction } = require("../services/activity");
const { dropMissingLinks, removeFromTrash } = require("../services/trash");
const { SETUP_MESSAGE } = require("../utils/setup");

const PAGE_SIZE = 20;
const ALREADY_EXISTS = "23505";

const getTrash = async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const from = (page - 1) * PAGE_SIZE;

  const { data, count, error } = await supabase
    .from("trash")
    .select("*", { count: "exact" })
    .order("deleted_at", { ascending: false })
    .order("id")
    .range(from, from + PAGE_SIZE - 1);

  if (isMissingTable(error)) return res.status(503).json({ message: SETUP_MESSAGE });
  if (error) return res.status(500).json({ message: error.message });

  res.json({
    data,
    pagination: { page, total: count, totalPages: Math.ceil(count / PAGE_SIZE) },
  });
};

const restoreTransaction = async (req, res) => {
  const { id } = req.params;

  const { data: entry, error } = await supabase
    .from("trash")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) return res.status(500).json({ message: error.message });
  if (!entry) return res.status(404).json({ message: "This is no longer in the trash." });

  let record;
  try {
    record = await dropMissingLinks(entry.record);
  } catch (linkError) {
    return res.status(500).json({ message: linkError.message });
  }

  const { data, error: insertError } = await supabase
    .from("transactions")
    .insert(record)
    .select("*, categories (name), incharges (name)");

  // Someone else may have just restored it.
  if (insertError && insertError.code !== ALREADY_EXISTS) {
    return res.status(500).json({ message: insertError.message });
  }

  await removeFromTrash(id);
  if (data) {
    await logActivity(req.user, {
      action: "restored",
      itemType: "transaction",
      itemId: id,
      summary: data[0].description,
      details: describeTransaction(data[0]),
    });
  }
  res.json({ message: "Transaction restored" });
};

module.exports = { getTrash, restoreTransaction };
