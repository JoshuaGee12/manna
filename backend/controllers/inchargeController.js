const supabase = require("../config/supabase");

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

const createIncharge = async (req, res) => {
  const { name, contact_no } = req.body;

  const { data, error } = await supabase
    .from("incharges")
    .insert([{ name, contact_no }])
    .select();

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  res.status(201).json(data[0]);
};

const deleteIncharge = async (req, res) => {
  const { id } = req.params;

  const { error } = await supabase
    .from("incharges")
    .delete()
    .eq("id", id);

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  res.json({ message: "Incharge deleted successfully" });
};

module.exports = {
  getIncharges,
  createIncharge,
  deleteIncharge,
};