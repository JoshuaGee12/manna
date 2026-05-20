import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

function Categories() {
  const [categories, setCategories] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    type: "income",
  });

  const fetchCategories = async () => {
    const res = await axios.get("http://localhost:5000/api/categories");
    setCategories(res.data);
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
      await axios.post("http://localhost:5000/api/categories", formData);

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

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(`http://localhost:5000/api/categories/${id}`);

      toast.success("Category deleted successfully!");

      fetchCategories();
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete category!");
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-blue-700 mb-6">
        Categories
      </h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow-md p-6 mb-8"
      >
        <h2 className="text-xl font-bold mb-4">Add Category</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            name="name"
            placeholder="Category name"
            value={formData.name}
            onChange={handleChange}
            required
            className="border p-2 rounded"
          />

          <select
            name="type"
            value={formData.type}
            onChange={handleChange}
            className="border p-2 rounded"
          >
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          <button
            type="submit"
            className="bg-blue-700 text-white px-4 py-2 rounded"
          >
            Add Category
          </button>
        </div>
      </form>

      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">Category List</h2>

        <table className="w-full border">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2 text-left">Name</th>
              <th className="border p-2 text-left">Type</th>
              <th className="border p-2 text-left">Action</th>
            </tr>
          </thead>

          <tbody>
            {categories.map((category) => (
              <tr key={category.id}>
                <td className="border p-2">{category.name}</td>
                <td className="border p-2 capitalize">{category.type}</td>
                <td className="border p-2">
                  <button
                    onClick={() => handleDelete(category.id)}
                    className="bg-red-600 text-white px-3 py-1 rounded"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Categories;