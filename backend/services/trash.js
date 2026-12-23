const supabase = require("../config/supabase");
const { getName } = require("../utils/roles");

// Trash is its own table, so nothing that adds up transactions can count a
// deleted one by mistake.

// Copies first and deletes second, so a failure in between never loses a record.
const moveToTrash = async (user, transaction) => {
  const { categories, incharges, ...record } = transaction;

  const { error } = await supabase.from("trash").upsert({
    id: record.id,
    deleted_at: new Date().toISOString(),
    deleted_by: user.id,
    deleted_by_name: getName(user),
    category_name: categories?.name || null,
    record,
  });
  if (error) return { error };

  const result = await supabase
    .from("transactions")
    .delete()
    .eq("id", record.id)
    .select("id");
  if (result.error) await removeFromTrash(record.id);
  return result;
};

const removeFromTrash = async (id) => {
  const { error } = await supabase.from("trash").delete().eq("id", id);
  if (error) console.error("Could not clear a trash entry:", error.message);
};

const LINKS = {
  category_id: "categories",
  incharge_id: "incharges",
  recorded_by: "profiles",
};

// A category or incharge may be gone by now. The record comes back without it.
const dropMissingLinks = async (record) => {
  const checked = { ...record };
  for (const [column, table] of Object.entries(LINKS)) {
    if (!checked[column]) continue;
    const { data, error } = await supabase
      .from(table)
      .select("id")
      .eq("id", checked[column])
      .maybeSingle();
    if (error) throw error;
    if (!data) checked[column] = null;
  }
  return checked;
};

module.exports = { dropMissingLinks, moveToTrash, removeFromTrash };
