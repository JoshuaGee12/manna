import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [filters, setFilters] = useState({
    type: "all",
    month: "",
    year: "2026",
    search: "",
  });

  const [formData, setFormData] = useState({
    type: "income",
    amount: "",
    category_id: "",
    description: "",
    transaction_date: "",
    payment_method: "Cash",
    reference_no: "",
  });

  const fetchTransactions = async () => {
    const res = await axios.get("http://localhost:5000/api/transactions", {
      params: filters,
    });

    setTransactions(res.data);
  };

  const fetchCategories = async () => {
    const res = await axios.get("http://localhost:5000/api/categories");
    setCategories(res.data);
  };

  useEffect(() => {
    fetchTransactions();
    fetchCategories();
  }, []);

  const filteredCategories = categories.filter(
    (category) => category.type === formData.type,
  );

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleTypeChange = (e) => {
    setFormData({
      ...formData,
      type: e.target.value,
      category_id: "",
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      type: "income",
      amount: "",
      category_id: "",
      description: "",
      transaction_date: "",
      payment_method: "Cash",
      reference_no: "",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      ...formData,
      amount: Number(formData.amount),
    };

    if (editingId) {
      await axios.put(
        `http://localhost:5000/api/transactions/${editingId}`,
        payload,
      );
      toast.success("Transaction updated successfully!");
    } else {
      await axios.post("http://localhost:5000/api/transactions", payload);
      toast.success("Transaction added successfully!");
    }

    resetForm();
    fetchTransactions();
  };

  const handleEdit = (transaction) => {
    setEditingId(transaction.id);

    setFormData({
      type: transaction.type,
      amount: transaction.amount,
      category_id: transaction.category_id,
      description: transaction.description || "",
      transaction_date: transaction.transaction_date,
      payment_method: transaction.payment_method || "Cash",
      reference_no: transaction.reference_no || "",
    });
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this transaction?",
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(`http://localhost:5000/api/transactions/${id}`);

      toast.success("Transaction deleted successfully!");

      fetchTransactions();
    } catch (error) {
      console.error(error);

      toast.error("Failed to delete transaction!");
    }
  };
  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const applyFilters = () => {
    fetchTransactions();
  };

  const clearFilters = () => {
    setFilters({
      type: "all",
      month: "",
      year: "2026",
      search: "",
    });
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-blue-700 mb-6">
        Manna Transactions
      </h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow-md p-6 mb-8"
      >
        <h2 className="text-xl font-bold mb-4">
          {editingId ? "Edit Transaction" : "Add Transaction"}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <select
            name="type"
            value={formData.type}
            onChange={handleTypeChange}
            className="border p-2 rounded"
          >
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          <input
            type="number"
            name="amount"
            placeholder="Amount"
            value={formData.amount}
            onChange={handleChange}
            required
            className="border p-2 rounded"
          />

          <select
            name="category_id"
            value={formData.category_id}
            onChange={handleChange}
            required
            className="border p-2 rounded"
          >
            <option value="">Select Category</option>

            {filteredCategories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <input
            type="text"
            name="description"
            placeholder="Description"
            value={formData.description}
            onChange={handleChange}
            className="border p-2 rounded"
          />

          <input
            type="date"
            name="transaction_date"
            value={formData.transaction_date}
            onChange={handleChange}
            required
            className="border p-2 rounded"
          />

          <select
            name="payment_method"
            value={formData.payment_method}
            onChange={handleChange}
            className="border p-2 rounded"
          >
            <option value="Cash">Cash</option>
            <option value="GCash">GCash</option>
            <option value="Bank Transfer">Bank Transfer</option>
            <option value="Check">Check</option>
          </select>

          <input
            type="text"
            name="reference_no"
            placeholder="Reference No."
            value={formData.reference_no}
            onChange={handleChange}
            className="border p-2 rounded"
          />
        </div>

        <div className="flex gap-3 mt-4">
          <button
            type="submit"
            className="bg-blue-700 text-white px-4 py-2 rounded"
          >
            {editingId ? "Update Transaction" : "Save Transaction"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="bg-gray-500 text-white px-4 py-2 rounded"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <h2 className="text-xl font-bold mb-4">Search & Filter</h2>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <input
            type="text"
            name="search"
            placeholder="Search description"
            value={filters.search}
            onChange={handleFilterChange}
            className="border p-2 rounded"
          />

          <select
            name="type"
            value={filters.type}
            onChange={handleFilterChange}
            className="border p-2 rounded"
          >
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          <select
            name="month"
            value={filters.month}
            onChange={handleFilterChange}
            className="border p-2 rounded"
          >
            <option value="">All Months</option>
            <option value="01">January</option>
            <option value="02">February</option>
            <option value="03">March</option>
            <option value="04">April</option>
            <option value="05">May</option>
            <option value="06">June</option>
            <option value="07">July</option>
            <option value="08">August</option>
            <option value="09">September</option>
            <option value="10">October</option>
            <option value="11">November</option>
            <option value="12">December</option>
          </select>

          <input
            type="number"
            name="year"
            value={filters.year}
            onChange={handleFilterChange}
            className="border p-2 rounded"
          />

          <div className="flex gap-2">
            <button
              onClick={applyFilters}
              className="bg-blue-700 text-white px-4 py-2 rounded"
            >
              Apply
            </button>

            <button
              onClick={clearFilters}
              className="bg-gray-500 text-white px-4 py-2 rounded"
            >
              Clear
            </button>
          </div>
        </div>
      </div>

      <h2 className="text-2xl font-bold mb-4">Transaction List</h2>

      <div className="space-y-4">
        {transactions.map((transaction) => (
          <div
            key={transaction.id}
            className="bg-white rounded-xl shadow-md p-5"
          >
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold text-lg">
                  {transaction.description || "No description"}
                </h3>

                <p>Amount: ₱{Number(transaction.amount).toFixed(2)}</p>
                <p>Type: {transaction.type}</p>
                <p>Category: {transaction.categories?.name}</p>
                <p>Date: {transaction.transaction_date}</p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(transaction)}
                  className="bg-yellow-500 text-white px-3 py-1 rounded"
                >
                  Edit
                </button>

                <button
                  onClick={() => handleDelete(transaction.id)}
                  className="bg-red-600 text-white px-3 py-1 rounded"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Transactions;
