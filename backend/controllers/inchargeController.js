const supabase = require("../config/supabase");
const { isMissingTable, logActivity } = require("../services/activity");
const { readInchargeBalances } = require("../services/inchargeBalances");

const getIncharges = async (req, res) => {
  const { data, error } = await supabase
    .from("incharges")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  res.json(data);
};

const getInchargeBalances = async (req, res) => {
  const { data, error } = await readInchargeBalances();
  if (error) return res.status(500).json({ message: error.message });
  res.json(data);
};

const createIncharge = async (req, res) => {
  const { name, contact_no } = req.body;

  const { data, error } = await supabase
    .from("incharges")
    .insert([{ name, contact_no }])
    .select();

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  await logActivity(req.user, {
    action: "added",
    itemType: "incharge",
    itemId: data[0].id,
    summary: data[0].name,
  });
  res.status(201).json(data[0]);
};

// Deleting someone with records would leave those records without an incharge.
const hasRecords = async (id) => {
  const results = await Promise.all(
    ["transactions", "loans"].map((table) =>
      supabase.from(table).select("id").eq("incharge_id", id).limit(1),
    ),
  );
  const error = results.find(
    (result) => result.error && !isMissingTable(result.error),
  )?.error;
  return { found: results.some(({ data }) => data?.length > 0), error };
};

const deleteIncharge = async (req, res) => {
  const { id } = req.params;

  const records = await hasRecords(id);
  if (records.error) {
    return res.status(500).json({ message: records.error.message });
  }
  if (records.found) {
    return res.status(409).json({
      message: "This incharge has transactions or loans, so they can't be deleted.",
    });
  }

  const { data, error } = await supabase
    .from("incharges")
    .delete()
    .eq("id", id)
    .select();

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  if (data.length === 0) {
    return res.status(404).json({ message: "Incharge not found." });
  }

  await logActivity(req.user, {
    action: "deleted",
    itemType: "incharge",
    itemId: id,
    summary: data[0].name,
  });
  res.json({ message: "Incharge deleted successfully" });
};

module.exports = {
  getIncharges,
  getInchargeBalances,
  createIncharge,
  deleteIncharge,
};