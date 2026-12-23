import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import AddButton from "../components/AddButton";
import Icon from "../components/Icon";
import {
  ConfirmDelete,
  EmptyRow,
  Field,
  FormError,
  Modal,
  PageHeader,
  TypeBadge,
} from "../components/ui";
import {
  MONTH_OPTIONS,
  currentYear,
  formatDate,
  formatPeso,
} from "../lib/format";
import { errorMessage } from "../lib/errors";
import { downloadTransactionsXlsx } from "../lib/transactionsXlsx";

const emptyFilters = () => ({
  type: "all",
  month: "",
  year: currentYear(),
  search: "",
});

function Transactions({ canEdit, isAdmin }) {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [incharges, setIncharges] = useState([]);
  const [editingId, setEditingId] = useState(null);
  // The Dashboard's add button opens this page with the form ready.
  const location = useLocation();
  const navigate = useNavigate();
  const [formOpen, setFormOpen] = useState(
    canEdit && location.state?.add === true,
  );
  const [formError, setFormError] = useState("");
  const [deleting, setDeleting] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [filters, setFilters] = useState(emptyFilters);

  const [formData, setFormData] = useState({
    type: "income",
    amount: "",
    category_id: "",
    description: "",
    transaction_date: "",
    payment_method: "Cash",
    reference_no: "",
    incharge_id: "",
  });

  const fetchTransactions = async (
    page = 1,
    { limit = pagination.limit || 10, activeFilters = filters } = {},
  ) => {
    try {
      const res = await axios.get("/api/transactions", {
        params: {
          ...activeFilters,
          page,
          limit,
        },
      });

      if (Array.isArray(res.data)) {
        setTransactions(res.data);
        setPagination({
          page: 1,
          limit: res.data.length,
          total: res.data.length,
          totalPages: 1,
        });
      } else {
        setTransactions(res.data.data || []);
        setPagination(
          res.data.pagination || {
            page: 1,
            limit: 10,
            total: 0,
            totalPages: 1,
          },
        );
      }
      setLoaded(true);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load transactions!");
    }
  };

  const fetchCategories = async () => {
    const res = await axios.get("/api/categories");
    setCategories(res.data);
  };

  const fetchIncharges = async () => {
    const res = await axios.get("/api/incharges");
    setIncharges(res.data);
  };

  useEffect(() => {
    fetchTransactions(1);
    fetchCategories();
    fetchIncharges();
  }, []);

  // Forget the request, so refreshing the page does not open the form again.
  useEffect(() => {
    if (location.state?.add) navigate(".", { replace: true, state: null });
  }, [location.state, navigate]);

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
    setFormError("");

    setFormData({
      type: "income",
      amount: "",
      category_id: "",
      description: "",
      transaction_date: "",
      payment_method: "Cash",
      reference_no: "",
      incharge_id: "",
    });
  };

  const openNewForm = () => {
    resetForm();
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    resetForm();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    const payload = {
      ...formData,
      amount: Number(formData.amount),
      // The database rejects an empty string here.
      incharge_id: formData.incharge_id || null,
    };

    try {
      if (editingId) {
        await axios.put(
          `/api/transactions/${editingId}`,
          payload,
        );

        toast.success("Transaction updated successfully!");
      } else {
        await axios.post("/api/transactions", payload);

        toast.success("Transaction added successfully!");
      }

      closeForm();
      fetchTransactions(1);
    } catch (error) {
      console.error(error);
      setFormError("The transaction was not saved. Please try again.");
    }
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
      incharge_id: transaction.incharge_id || "",
    });

    setFormError("");
    setFormOpen(true);
  };

  const handleDelete = async () => {
    const { id } = deleting;
    setDeleting(null);

    try {
      await axios.delete(`/api/transactions/${id}`);

      toast.success("Transaction moved to the trash.");

      // Step back a page when its last row was just deleted.
      const wasLastRow = transactions.length === 1 && pagination.page > 1;
      fetchTransactions(pagination.page - (wasLastRow ? 1 : 0));
    } catch (error) {
      console.error(error);
      toast.error(errorMessage(error));
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  // Loads what the filters say and returns them.
  const showFiltered = () => {
    // A month needs a year, so an empty year means the current one.
    const applied =
      filters.month && !filters.year
        ? { ...filters, year: currentYear() }
        : filters;
    setFilters(applied);
    fetchTransactions(1, { activeFilters: applied });
    return applied;
  };

  const applyFilters = (e) => {
    e.preventDefault();
    showFiltered();
  };

  const handleExport = async () => {
    setExporting(true);
    // Refresh the list too, so it always matches the file.
    const applied = showFiltered();

    try {
      const res = await axios.get("/api/transactions/export", {
        params: applied,
      });
      if (res.data.length === 0) {
        toast.info("There are no transactions to export.");
        return;
      }
      const period = [applied.year || "all-years", applied.month]
        .filter(Boolean)
        .join("-");
      downloadTransactionsXlsx(res.data, `manna-transactions-${period}.xlsx`);
    } catch (error) {
      console.error(error);
      toast.error(errorMessage(error));
    } finally {
      setExporting(false);
    }
  };

  const clearFilters = () => {
    const cleared = emptyFilters();
    setFilters(cleared);
    fetchTransactions(1, { activeFilters: cleared });
  };

  const changePage = (newPage) => {
    if (newPage < 1 || newPage > pagination.totalPages) return;
    fetchTransactions(newPage);
  };

  const changeLimit = (e) => {
    fetchTransactions(1, { limit: Number(e.target.value) });
  };

  return (
    <div className="pb-16 lg:pb-0">
      <PageHeader
        title="Transactions"
        description="Record and review income and expenses"
      >
        <div className="flex flex-wrap gap-3">
          {isAdmin && (
            <Link to="/trash" className="btn btn-secondary">
              <Icon name="trash" />
              Trash
            </Link>
          )}
          <button
            type="button"
            onClick={handleExport}
            disabled={exporting}
            className="btn btn-secondary"
          >
            <Icon name="download" />
            Export to Excel
          </button>
          {canEdit && (
            <button
              type="button"
              onClick={openNewForm}
              className="btn btn-primary hidden lg:inline-flex"
            >
              <Icon name="plus" />
              Add transaction
            </button>
          )}
        </div>
      </PageHeader>

      <form
        onSubmit={applyFilters}
        className="card p-4 mb-4 flex flex-wrap items-center gap-3"
      >
        <div className="relative flex-[2] min-w-56">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft">
            <Icon name="search" size={16} />
          </span>
          <input
            type="search"
            name="search"
            aria-label="Search description"
            placeholder="Search description"
            value={filters.search}
            onChange={handleFilterChange}
            className="input"
            style={{ paddingLeft: "36px" }}
          />
        </div>

        <select
          name="type"
          aria-label="Type"
          value={filters.type}
          onChange={handleFilterChange}
          className="input flex-1 min-w-32"
        >
          <option value="all">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>

        <select
          name="month"
          aria-label="Month"
          value={filters.month}
          onChange={handleFilterChange}
          className="input flex-1 min-w-36"
        >
          <option value="">All months</option>
          {MONTH_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        <input
          type="number"
          name="year"
          aria-label="Year"
          placeholder="All years"
          min="1900"
          max="2100"
          value={filters.year}
          onChange={handleFilterChange}
          className="input flex-1 min-w-24"
        />

        <div className="flex gap-2">
          <button type="submit" className="btn btn-primary">
            Apply
          </button>
          <button
            type="button"
            onClick={clearFilters}
            className="btn btn-secondary"
          >
            Clear
          </button>
        </div>
      </form>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th className="hidden xl:table-cell">Date</th>
                <th>Description</th>
                <th className="hidden xl:table-cell">Type</th>
                <th className="hidden xl:table-cell">Category</th>
                <th className="hidden xl:table-cell">Incharge</th>
                <th className="hidden xl:table-cell">Payment</th>
                <th className="num">Amount</th>
                {canEdit && (
                  <th>
                    <span className="sr-only">Actions</span>
                  </th>
                )}
              </tr>
            </thead>

            <tbody>
              {transactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td className="hidden xl:table-cell whitespace-nowrap">
                    {formatDate(transaction.transaction_date)}
                  </td>
                  <td className="xl:min-w-48">
                    <p className="font-medium">
                      {transaction.description || "No description"}
                    </p>
                    {transaction.reference_no && (
                      <p className="text-[13px] text-ink-soft">
                        Ref. {transaction.reference_no}
                      </p>
                    )}
                    {transaction.recorder && (
                      <p className="text-[13px] text-ink-soft">
                        Added by {transaction.recorder.full_name}
                      </p>
                    )}
                    {/* On phones and tablets the other columns move in here */}
                    <div className="xl:hidden mt-1 space-y-1 text-[13px] text-ink-soft">
                      <p>{formatDate(transaction.transaction_date)}</p>
                      <p>
                        {[
                          transaction.categories?.name,
                          transaction.incharges?.name,
                          transaction.payment_method,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                      <TypeBadge type={transaction.type} />
                    </div>
                  </td>
                  <td className="hidden xl:table-cell">
                    <TypeBadge type={transaction.type} />
                  </td>
                  <td className="hidden xl:table-cell">
                    {transaction.categories?.name || "–"}
                  </td>
                  <td className="hidden xl:table-cell whitespace-nowrap">
                    {transaction.incharges?.name || "–"}
                  </td>
                  <td className="hidden xl:table-cell whitespace-nowrap">
                    {transaction.payment_method || "–"}
                  </td>
                  <td className="num font-semibold">
                    {formatPeso(transaction.amount)}
                  </td>
                  {canEdit && (
                    <td>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleEdit(transaction)}
                          className="icon-btn"
                          aria-label="Edit transaction"
                          title="Edit"
                        >
                          <Icon name="edit" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(transaction)}
                          className="icon-btn icon-btn-danger"
                          aria-label="Delete transaction"
                          title="Delete"
                        >
                          <Icon name="trash" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}

              {loaded && transactions.length === 0 && (
                <EmptyRow colSpan={8}>
                  No transactions found. Try different filters, or empty the year
                  to see all years.
                </EmptyRow>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-t border-line">
          <p className="text-sm text-ink-soft">
            Page {pagination.page} of {Math.max(pagination.totalPages, 1)},{" "}
            {pagination.total} total
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Rows per page"
              value={pagination.limit}
              onChange={changeLimit}
              className="input"
              style={{ width: "auto" }}
            >
              <option value="5">5 per page</option>
              <option value="10">10 per page</option>
              <option value="20">20 per page</option>
            </select>
            <button
              type="button"
              onClick={() => changePage(pagination.page - 1)}
              disabled={pagination.page <= 1}
              className="btn btn-secondary"
            >
              <Icon name="left" size={16} />
              Prev
            </button>
            <button
              type="button"
              onClick={() => changePage(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              className="btn btn-secondary"
            >
              Next
              <Icon name="right" size={16} />
            </button>
          </div>
        </div>
      </div>

      {canEdit && <AddButton onClick={openNewForm} />}

      <Modal
        open={formOpen}
        title={editingId ? "Edit transaction" : "Add transaction"}
        onClose={closeForm}
      >
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Type">
              <select
                name="type"
                value={formData.type}
                onChange={handleTypeChange}
                className="input"
              >
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </Field>

            <Field label="Amount (₱)">
              <input
                type="number"
                name="amount"
                step="0.01"
                placeholder="0.00"
                value={formData.amount}
                onChange={handleChange}
                required
                className="input"
              />
            </Field>

            <Field label="Category">
              <select
                name="category_id"
                value={formData.category_id}
                onChange={handleChange}
                required
                className="input"
              >
                <option value="">Select category</option>
                {filteredCategories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Date">
              <input
                type="date"
                name="transaction_date"
                value={formData.transaction_date}
                onChange={handleChange}
                required
                className="input"
              />
            </Field>

            <Field label="Description" optional className="sm:col-span-2">
              <input
                type="text"
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="input"
              />
            </Field>

            <Field label="Incharge" optional>
              <select
                name="incharge_id"
                value={formData.incharge_id}
                onChange={handleChange}
                className="input"
              >
                <option value="">Select incharge</option>
                {incharges.map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Payment method">
              <select
                name="payment_method"
                value={formData.payment_method}
                onChange={handleChange}
                className="input"
              >
                <option value="Cash">Cash</option>
                <option value="GCash">GCash</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Check">Check</option>
              </select>
            </Field>

            <Field label="Reference no." optional className="sm:col-span-2">
              <input
                type="text"
                name="reference_no"
                value={formData.reference_no}
                onChange={handleChange}
                className="input"
              />
            </Field>
          </div>

          <FormError>{formError}</FormError>

          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={closeForm}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingId ? "Save changes" : "Add transaction"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDelete
        open={Boolean(deleting)}
        title="Delete transaction?"
        message={
          deleting
            ? `${deleting.description || "This transaction"} (${formatPeso(deleting.amount)}, ${formatDate(deleting.transaction_date)}) will move to the trash. An admin can restore it.`
            : ""
        }
        onCancel={() => setDeleting(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

export default Transactions;
