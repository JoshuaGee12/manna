import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import AddButton from "../components/AddButton";
import Avatar from "../components/Avatar";
import HeroPanel from "../components/HeroPanel";
import Icon from "../components/Icon";
import LoanDetails from "../components/LoanDetails";
import LoanForm from "../components/LoanForm";
import { LoanProgress, LoanStatus } from "../components/LoanParts";
import {
  ConfirmDelete,
  FormError,
  Modal,
  PageHeader,
} from "../components/ui";
import { errorMessage } from "../lib/errors";
import { formatDate, formatPeso } from "../lib/format";

const FILTERS = [
  { label: "All", matches: () => true },
  { label: "Unpaid", matches: (loan) => loan.balance > 0 },
  { label: "Paid", matches: (loan) => loan.balance <= 0 },
];

// Unpaid loans first. The server already put the newest on top.
const unpaidFirst = (loans) =>
  loans.toSorted((a, b) => (b.balance > 0) - (a.balance > 0));

function LoanCard({ loan, onOpen }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(loan.id)}
      aria-haspopup="dialog"
      className="card w-full p-5 text-left hover:bg-hover"
    >
      <span className="flex items-start gap-3.5 mb-4">
        <Avatar name={loan.borrower} />
        <span className="flex-1 min-w-0">
          <span className="block font-medium wrap-anywhere">
            {loan.borrower}
          </span>
          <span className="block text-[13px] text-ink-soft wrap-anywhere">
            {[formatDate(loan.loan_date), loan.incharges?.name]
              .filter(Boolean)
              .join(" · ")}
          </span>
        </span>
        <LoanStatus loan={loan} />
      </span>
      <span className="block mb-2.5 text-xl font-semibold tabular-nums">
        {formatPeso(loan.amount)}
      </span>
      <LoanProgress loan={loan} />
    </button>
  );
}

function Loans({ canEdit, isAdmin }) {
  const [loans, setLoans] = useState(null);
  const [summary, setSummary] = useState(null);
  const [incharges, setIncharges] = useState([]);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState(FILTERS[0]);
  const [search, setSearch] = useState("");
  // The Dashboard's Loan button opens this page with the form ready.
  const location = useLocation();
  const navigate = useNavigate();
  const [formOpen, setFormOpen] = useState(
    canEdit && location.state?.add === true,
  );
  const [viewingId, setViewingId] = useState(null);
  // What to delete: { loan } or { loan, payment }.
  const [deleting, setDeleting] = useState(null);

  const loadLoans = useCallback(
    () =>
      Promise.all([
        axios.get("/api/loans"),
        axios.get("/api/reports/dashboard"),
        axios.get("/api/incharges/balances"),
      ])
        .then(([loansRes, summaryRes, balancesRes]) => {
          setLoans(loansRes.data);
          setSummary(summaryRes.data);
          // Without the one for records that have no incharge.
          setIncharges(balancesRes.data.filter(({ id }) => id !== null));
          setError("");
        })
        .catch((err) => {
          console.error(err);
          setError(errorMessage(err));
        }),
    [],
  );

  useEffect(() => {
    loadLoans();
  }, [loadLoans]);

  // Forget the request, so refreshing the page does not open the form again.
  useEffect(() => {
    if (location.state?.add) navigate(".", { replace: true, state: null });
  }, [location.state, navigate]);

  const handleAdded = () => {
    setFormOpen(false);
    toast.success("Loan added.");
    loadLoans();
  };

  const handlePaid = (loan) => {
    toast.success(
      loan.balance > 0
        ? `Payment saved. ${formatPeso(loan.balance)} left.`
        : `${loan.borrower} has paid in full!`,
    );
    setLoans((current) =>
      current.map((item) => (item.id === loan.id ? loan : item)),
    );
    loadLoans();
  };

  const handleDelete = async () => {
    const { loan, payment } = deleting;
    setDeleting(null);
    try {
      await axios.delete(
        `/api/loans/${loan.id}${payment ? `/payments/${payment.id}` : ""}`,
      );
      toast.success(payment ? "Payment deleted." : "Loan deleted.");
      if (!payment) setViewingId(null);
    } catch (err) {
      console.error(err);
      toast.error(errorMessage(err));
    }
    loadLoans();
  };

  const viewing = loans?.find(({ id }) => id === viewingId);
  const unpaid = loans?.filter((loan) => loan.balance > 0) || [];
  const shown = unpaidFirst(loans || []).filter(
    (loan) =>
      filter.matches(loan) &&
      loan.borrower.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const borrowers = [
    ...new Set(loans?.map(({ borrower }) => borrower)),
  ].sort();

  return (
    <div className="pb-16 lg:pb-0">
      <PageHeader
        title="Member loans"
        description="Church funds lent to members and paid back"
      >
        {canEdit && (
          <button
            type="button"
            onClick={() => setFormOpen(true)}
            className="btn btn-primary hidden lg:inline-flex"
          >
            <Icon name="plus" />
            Add loan
          </button>
        )}
      </PageHeader>

      <FormError>{error}</FormError>

      {loans && summary && (
        <>
          <HeroPanel
            title="Out on loan"
            value={formatPeso(summary.onLoan)}
            stats={[
              { label: "Unpaid loans", value: unpaid.length },
              { label: "Paid loans", value: loans.length - unpaid.length },
              { label: "Cash on hand", value: formatPeso(summary.cashOnHand) },
            ]}
          />

          <div className="card p-4 my-4 flex flex-wrap items-center gap-3">
            <div role="group" aria-label="Status" className="flex gap-2">
              {FILTERS.map((option) => (
                <button
                  key={option.label}
                  type="button"
                  aria-pressed={filter === option}
                  onClick={() => setFilter(option)}
                  className={`h-10 px-4 rounded-full border text-sm font-semibold transition-colors ${
                    filter === option
                      ? "bg-brand-soft border-brand-soft text-brand-ink"
                      : "border-line-strong text-ink-soft hover:text-ink hover:bg-subtle"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <div className="relative flex-1 min-w-56">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft">
                <Icon name="search" size={16} />
              </span>
              <input
                type="search"
                aria-label="Search borrower"
                placeholder="Search borrower"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input"
                style={{ paddingLeft: "36px" }}
              />
            </div>
          </div>

          {shown.length === 0 && (
            <p className="card px-5 py-10 text-center text-sm text-ink-soft">
              {loans.length === 0 ? "No loans yet." : "No loans found."}
            </p>
          )}
          <ul className="grid gap-4 md:grid-cols-2">
            {shown.map((loan) => (
              <li key={loan.id}>
                <LoanCard loan={loan} onOpen={setViewingId} />
              </li>
            ))}
          </ul>
        </>
      )}

      {canEdit && loans && (
        <AddButton label="Add loan" onClick={() => setFormOpen(true)} />
      )}

      <Modal
        open={formOpen}
        title="Add loan"
        onClose={() => setFormOpen(false)}
      >
        {formOpen && (
          <LoanForm
            borrowers={borrowers}
            incharges={incharges}
            cashOnHand={summary?.cashOnHand}
            onSaved={handleAdded}
            onCancel={() => setFormOpen(false)}
          />
        )}
      </Modal>

      <Modal
        open={Boolean(viewing)}
        title="Loan details"
        onClose={() => setViewingId(null)}
        width="480px"
      >
        {viewing && (
          <LoanDetails
            key={viewing.id}
            loan={viewing}
            canEdit={canEdit}
            onPaid={handlePaid}
            onDelete={isAdmin ? (loan) => setDeleting({ loan }) : undefined}
            onDeletePayment={
              isAdmin
                ? (payment) => setDeleting({ loan: viewing, payment })
                : undefined
            }
          />
        )}
      </Modal>

      <ConfirmDelete
        open={Boolean(deleting)}
        title={deleting?.payment ? "Delete payment?" : "Delete loan?"}
        message={
          deleting?.payment
            ? `The payment of ${formatPeso(deleting.payment.amount)} will be deleted, and ${deleting.loan.borrower} will owe it again.`
            : `The loan of ${deleting?.loan.borrower} will be permanently deleted.`
        }
        onCancel={() => setDeleting(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

export default Loans;
