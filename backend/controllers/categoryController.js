const supabase = require("../config/supabase");
const { logActivity } = require("../services/activity");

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

  await logActivity(req.user, {
    action: "added",
    itemType: "category",
    itemId: data[0].id,
    summary: data[0].name,
    details: { Type: data[0].type },
  });
  res.status(201).json(data[0]);
};

const deleteCategory = async (req, res) => {
  const { id } = req.params;

  const { data, error } = await supabase
    .from("categories")
    .delete()
    .eq("id", id)
    .select();

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  if (data.length === 0) {
    return res.status(404).json({ message: "Category not found." });
  }

  await logActivity(req.user, {
    action: "deleted",
    itemType: "category",
    itemId: id,
    summary: data[0].name,
  });
  res.json({ message: "Category deleted successfully" });
};

module.exports = {
  getCategories,
  createCategory,
  deleteCategory,
};