import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import Icon from "../components/Icon";
import { CategoryTile } from "../components/TransactionParts";
import {
  ConfirmDelete,
  Field,
  PageHeader,
} from "../components/ui";

const GROUPS = [
  { type: "income", title: "Income" },
  { type: "expense", title: "Expenses" },
];

function Categories({ canEdit }) {
  const [categories, setCategories] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    type: "income",
  });

  const fetchCategories = async () => {
    try {
      const res = await axios.get("/api/categories");
      setCategories(res.data);
      setLoaded(true);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load categories!");
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await axios.post("/api/categories", formData);

      toast.success("Category added successfully!");

      setFormData({
        name: "",
        type: "income",
      });

      fetchCategories();
    } catch (error) {
      console.error(error);
      toast.error("Failed to add category!");
    }
  };

  const handleDelete = async () => {
    const { id } = deleting;
    setDeleting(null);

    try {
      await axios.delete(`/api/categories/${id}`);

      toast.success("Category deleted successfully!");

      fetchCategories();
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete category!");
    }
  };

  return (
    <div>
      <PageHeader
        title="Categories"
        description="Group income and expenses so reports are easier to read"
      />

      {canEdit && (
        <form onSubmit={handleSubmit} className="card p-5 mb-4">
          <h2 className="font-semibold mb-4">Add category</h2>
          <div className="flex flex-wrap items-end gap-4">
            <Field label="Name" className="flex-[2] min-w-56">
              <input
                type="text"
                name="name"
                placeholder="e.g. Regular Giving"
                value={formData.name}
                onChange={handleChange}
                required
                className="input"
              />
            </Field>
            <Field label="Type" className="flex-1 min-w-44">
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="input"
              >
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </Field>
            <button type="submit" className="btn btn-primary">
              <Icon name="plus" />
              Add category
            </button>
          </div>
        </form>
      )}

      {loaded && (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          {GROUPS.map(({ type, title }) => {
            const items = categories.filter((item) => item.type === type);
            return (
              <section key={type} className="card p-5">
                <h2 className="font-semibold mb-2">{title}</h2>
                {items.length === 0 && (
                  <p className="py-4 text-sm text-ink-soft">
                    None yet. {canEdit && "Add the first one above."}
                  </p>
                )}
                <ul className="divide-y divide-line">
                  {items.map((category) => (
                    <li
                      key={category.id}
                      className="flex items-center gap-3.5 py-2.5"
                    >
                      <CategoryTile type={type} category={category.name} />
                      <span className="flex-1 min-w-0 font-medium wrap-anywhere">
                        {category.name}
                      </span>
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => setDeleting(category)}
                          className="icon-btn icon-btn-danger"
                          aria-label={`Delete ${category.name}`}
                          title="Delete"
                        >
                          <Icon name="trash" />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      <ConfirmDelete
        open={Boolean(deleting)}
        title="Delete category?"
        message={`"${deleting?.name}" will be permanently deleted.`}
        onCancel={() => setDeleting(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

export default Categories;
