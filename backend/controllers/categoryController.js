const supabase = require("../config/supabase");

const getCategories = async (req, res) => {
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  res.json(data);
};

const createCategory = async (req, res) => {
  const { name, type } = req.body;

  const { data, error } = await supabase
    .from("categories")
    .insert([{ name, type }])
    .select();

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  res.status(201).json(data[0]);
};

const deleteCategory = async (req, res) => {
  const { id } = req.params;

  const { error } = await supabase
    .from("categories")
    .delete()
    .eq("id", id);

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  res.json({ message: "Category deleted successfully" });
};

module.exports = {
  getCategories,
  createCategory,
  deleteCategory,
};