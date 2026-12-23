import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import AddButton from "../components/AddButton";
import Icon from "../components/Icon";
import TransactionDetails from "../components/TransactionDetails";
import {
  CategoryTile,
  SignedAmount,
  TransactionList,
  TransactionNotes,
} from "../components/TransactionParts";
import {
  ConfirmDelete,
  Field,
  FormError,
  Modal,
  PageHeader,
} from "../components/ui";
import {
  MONTH_OPTIONS,
  currentYear,
  formatDate,
  formatPeso,
} from "../lib/format";
import { errorMessage } from "../lib/errors";
import { readLastChoices, saveLastChoices } from "../lib/lastChoices";
import {
  THIS_WEEK,
  isFullYear,
  quickPeriods,
  thisWeek,
} from "../lib/period";
import { downloadTransactionsXlsx } from "../lib/transactionsXlsx";

const emptyFilters = () => ({
  type: "all",
  month: "",
  year: currentYear(),
  search: "",
});

const TYPING_PAUSE = 350;

// Completes a half-typed year, and a month that has no year.
const completeFilters = (filters) => {
  const { month, year } = filters;
  const needsYear = month !== THIS_WEEK && (month !== "" || year !== "");
  return needsYear && !isFullYear(year)
    ? { ...filters, year: currentYear() }
    : filters;
};

const toParams = ({ month, year, ...others }) =>
  month === THIS_WEEK
    ? { ...others, ...thisWeek() }
    : { ...others, month, year };

const newTransaction = () => ({
  type: "income",
  amount: "",
  category_id: "",
  description: "",
  reference_no: "",
  ...readLastChoices(),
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
  const [saving, setSaving] = useState(false);
  // How many were added without closing the form, and the last one.
  const [added, setAdded] = useState({ count: 0, last: "" });
  const amountInput = useRef(null);
  const [viewing, setViewing] = useState(null);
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
  const typingTimer = useRef(null);
  const latestRequest = useRef(0);

  const [formData, setFormData] = useState(newTransaction);

  const fetchTransactions = async (
    page = 1,
    { limit = pagination.limit || 10, activeFilters = filters } = {},
  ) => {
    clearTimeout(typingTimer.current);
    latestRequest.current += 1;
    const request = latestRequest.current;

    try {
      const res = await axios.get("/api/transactions", {
        params: {
          ...toParams(completeFilters(activeFilters)),
          page,
          limit,
        },
      });

      // The filters changed again while this one was loading.
      if (request !== latestRequest.current) return;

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
      if (request !== latestRequest.current) return;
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
    return () => clearTimeout(typingTimer.current);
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
    setAdded({ count: 0, last: "" });
    setFormData(newTransaction());
  };

  const openNewForm = () => {
    resetForm();
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    resetForm();
  };

  const saveTransaction = async ({ addAnother }) => {
    setFormError("");
    setSaving(true);

    // A remembered incharge may have been deleted since.
    const inchargeExists = incharges.some(
      ({ id }) => String(id) === String(formData.incharge_id),
    );
    const payload = {
      ...formData,
      amount: Number(formData.amount),
      // The database rejects an empty string here.
      incharge_id:
        editingId || inchargeExists ? formData.incharge_id || null : null,
    };

    try {
      if (editingId) {
        await axios.put(`/api/transactions/${editingId}`, payload);
      } else {
        await axios.post("/api/transactions", payload);
        saveLastChoices(payload);
      }

      if (addAnother) {
        const category = categories.find(
          ({ id }) => String(id) === String(formData.category_id),
        );
        setAdded(({ count }) => ({
          count: count + 1,
          last: `${category?.name}, ${formatPeso(payload.amount)}`,
        }));
        setFormData({
          ...formData,
          amount: "",
          description: "",
          reference_no: "",
        });
        amountInput.current.focus();
      } else {
        toast.success(
          editingId
            ? "Transaction updated successfully!"
            : "Transaction added successfully!",
        );
        closeForm();
      }

      fetchTransactions(1);
    } catch (error) {
      console.error(error);
      setFormError("The transaction was not saved. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    saveTransaction({ addAnother: false });
  };

  const handleAddAnother = (e) => {
    if (e.currentTarget.form.reportValidity()) {
      saveTransaction({ addAnother: true });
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

  const applyFilters = (next) => {
    const applied = completeFilters(next);
    setFilters(applied);
    fetchTransactions(1, { activeFilters: applied });
    return applied;
  };

  const handleSelectFilter = (e) => {
    const next = { ...filters, [e.target.name]: e.target.value };
    if (next.month === THIS_WEEK) next.year = "";
    else if (filters.month === THIS_WEEK) next.year = currentYear();
    applyFilters(next);
  };

  // Waits for a pause in the typing, and for the whole year.
  const handleTypedFilter = (e) => {
    const next = { ...filters, [e.target.name]: e.target.value };
    setFilters(next);
    clearTimeout(typingTimer.current);
    if (completeFilters(next) === next) {
      typingTimer.current = setTimeout(
        () => fetchTransactions(1, { activeFilters: next }),
        TYPING_PAUSE,
      );
    }
  };

  const finishYear = () => {
    if (completeFilters(filters) !== filters) applyFilters(filters);
  };

  const submitFilters = (e) => {
    e.preventDefault();
    applyFilters(filters);
  };

  const handleExport = async () => {
    setExporting(true);
    // Refresh the list too, so it always matches the file.
    const applied = applyFilters(filters);
    const params = toParams(applied);

    try {
      const res = await axios.get("/api/transactions/export", {
        params,
      });
      if (res.data.length === 0) {
        toast.info("There are no transactions to export.");
        return;
      }
      const period = params.from
        ? `${params.from}-to-${params.to}`
        : [params.year || "all-years", params.month].filter(Boolean).join("-");
      downloadTransactionsXlsx(res.data, `manna-transactions-${period}.xlsx`);
    } catch (error) {
      console.error(error);
      toast.error(errorMessage(error));
    } finally {
      setExporting(false);
    }
  };

  const clearFilters = () => applyFilters(emptyFilters());

  const changePage = (newPage) => {
    if (newPage < 1 || newPage > pagination.totalPages) return;
    fetchTransactions(newPage);
  };

  const changeLimit = (e) => {
    fetchTransactions(1, { limit: Number(e.target.value) });
  };

  const editViewed = (transaction) => {
    setViewing(null);
    handleEdit(transaction);
  };

  const deleteViewed = (transaction) => {
    setViewing(null);
    setDeleting(transaction);
  };

  const rowActions = (transaction) => (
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
  );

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
        onSubmit={submitFilters}
        className="card p-4 mb-4 flex flex-wrap items-center gap-3"
      >
        <div
          role="group"
          aria-label="Quick dates"
          className="grid grid-cols-2 sm:flex gap-2 w-full"
        >
          {quickPeriods().map(({ label, period }) => {
            const chosen =
              filters.month === period.month && filters.year === period.year;
            return (
              <button
                key={label}
                type="button"
                aria-pressed={chosen}
                onClick={() => applyFilters({ ...filters, ...period })}
                className={`h-10 px-4 rounded-full border text-sm font-semibold transition-colors ${
                  chosen
                    ? "bg-brand-soft border-brand-soft text-brand-ink"
                    : "border-line-strong text-ink-soft hover:text-ink hover:bg-subtle"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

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
            onChange={handleTypedFilter}
            className="input"
            style={{ paddingLeft: "36px" }}
          />
        </div>

        <select
          name="type"
          aria-label="Type"
          value={filters.type}
          onChange={handleSelectFilter}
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
          onChange={handleSelectFilter}
          className="input flex-1 min-w-36"
        >
          <option value="">All months</option>
          <option value={THIS_WEEK}>This week</option>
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
          placeholder={filters.month === THIS_WEEK ? "" : "All years"}
          disabled={filters.month === THIS_WEEK}
          min="1900"
          max="2100"
          value={filters.year}
          onChange={handleTypedFilter}
          onBlur={finishYear}
          className="input flex-1 min-w-24 disabled:opacity-50"
        />

        <button
          type="button"
          onClick={clearFilters}
          className="btn btn-secondary"
        >
          Clear
        </button>
      </form>

      <div className="card">
        {loaded && transactions.length === 0 && (
          <p className="px-5 py-10 text-center text-sm text-ink-soft">
            No transactions found. Try different dates or filters.
          </p>
        )}

        {/* Phones and tablets */}
        {transactions.length > 0 && (
          <div className="xl:hidden p-5">
            <TransactionList
              transactions={transactions}
              onOpen={setViewing}
            />
          </div>
        )}

        {/* Computers */}
        {transactions.length > 0 && (
          <div className="hidden xl:block">
            <table className="table">
              <thead>
                <tr>
                  <th>Transaction</th>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Incharge</th>
                  <th>Payment</th>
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
                    <td>
                      <div className="flex items-center gap-3.5 min-w-52">
                        <CategoryTile
                          type={transaction.type}
                          category={transaction.categories?.name}
                        />
                        <div>
                          <p className="font-medium wrap-anywhere">
                            {transaction.description || "No description"}
                          </p>
                          <TransactionNotes transaction={transaction} />
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap">
                      {formatDate(transaction.transaction_date)}
                    </td>
                    <td>{transaction.categories?.name || "–"}</td>
                    <td>{transaction.incharges?.name || "–"}</td>
                    <td>{transaction.payment_method || "–"}</td>
                    <td className="num">
                      <SignedAmount
                        type={transaction.type}
                        amount={transaction.amount}
                      />
                    </td>
                    {canEdit && <td>{rowActions(transaction)}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-t border-line">
          <p role="status" className="text-sm text-ink-soft">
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

      <TransactionDetails
        transaction={viewing}
        onClose={() => setViewing(null)}
        onEdit={canEdit ? editViewed : undefined}
        onDelete={canEdit ? deleteViewed : undefined}
      />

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
                ref={amountInput}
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

          <p
            role="status"
            className={
              added.count > 0
                ? "mt-4 rounded-[10px] bg-brand-soft px-4 py-3 text-sm text-brand-ink"
                : "sr-only"
            }
          >
            {added.count > 0 && `${added.count} added. Last: ${added.last}`}
          </p>

          <div className="flex flex-col sm:flex-row sm:justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={closeForm}
              className="btn btn-secondary"
            >
              {added.count > 0 ? "Done" : "Cancel"}
            </button>
            {!editingId && (
              <button
                type="button"
                onClick={handleAddAnother}
                disabled={saving}
                className="btn btn-secondary"
              >
                Save and add another
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary"
            >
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
