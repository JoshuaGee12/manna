import { useState } from "react";
import axios from "axios";
import { errorMessage } from "../lib/errors";
import { formatDate, formatDay, formatPeso } from "../lib/format";
import { today } from "../lib/period";
import Icon from "./Icon";
import { LoanProgress, LoanStatus } from "./LoanParts";
import { Field, FormError, PaymentMethodSelect } from "./ui";

function PaymentForm({ loan, onSaved }) {
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(today);
  const [method, setMethod] = useState("Cash");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await axios.post(`/api/loans/${loan.id}/payments`, {
        amount: Number(amount),
        payment_date: date,
        payment_method: method,
      });
      setAmount("");
      onSaved(res.data);
    } catch (err) {
      console.error(err);
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-5 rounded-xl bg-subtle p-4">
      <h3 className="mb-3 font-semibold">Add payment</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field label="Amount (₱)">
            <input
              type="number"
              step="0.01"
              min="0.01"
              max={loan.balance}
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              className="input"
            />
          </Field>
          <button
            type="button"
            onClick={() => setAmount(String(loan.balance))}
            className="mt-2 text-sm font-semibold text-brand-ink hover:underline"
          >
            Pay the whole {formatPeso(loan.balance)}
          </button>
        </div>
        <Field label="Date paid">
          <input
            type="date"
            min={loan.loan_date}
            max={today()}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            className="input"
          />
        </Field>
        <Field label="Payment method">
          <PaymentMethodSelect
            value={method}
            onChange={(e) => setMethod(e.target.value)}
          />
        </Field>
      </div>
      <FormError>{error}</FormError>
      <button
        type="submit"
        disabled={saving}
        className="btn btn-primary w-full mt-4"
      >
        {saving ? "Saving…" : "Save payment"}
      </button>
    </form>
  );
}

function PaymentHistory({ loan, onDelete }) {
  if (loan.payments.length === 0) {
    return <p className="py-2 text-sm text-ink-soft">No payments yet.</p>;
  }
  return (
    <ul className="divide-y divide-line text-sm">
      {loan.payments.map((payment) => (
        <li key={payment.id} className="flex items-center gap-3 py-2.5">
          <span className="grid place-items-center size-8 shrink-0 rounded-full bg-brand-soft text-brand-ink">
            <Icon name="check" size={16} />
          </span>
          <div className="flex-1 min-w-0">
            <p className="font-medium">{formatDate(payment.payment_date)}</p>
            <p className="text-[13px] text-ink-soft wrap-anywhere">
              {[
                payment.payment_method,
                payment.recorder && `Added by ${payment.recorder.full_name}`,
              ]
                .filter(Boolean)
                .join(", ")}
            </p>
          </div>
          <p className="font-semibold tabular-nums">
            {formatPeso(payment.amount)}
          </p>
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(payment)}
              className="icon-btn icon-btn-danger"
              aria-label={`Delete payment of ${formatPeso(payment.amount)}`}
              title="Delete"
            >
              <Icon name="trash" />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

// Goes inside a Modal. Leave out onDelete and onDeletePayment for non-admins.
function LoanDetails({ loan, canEdit, onPaid, onDelete, onDeletePayment }) {
  const rows = [
    ["Date released", formatDay(loan.loan_date)],
    ["Fund from", loan.incharges?.name],
    ["Payment method", loan.payment_method],
    ["Purpose", loan.purpose],
    ["Added by", loan.recorder?.full_name],
  ];

  return (
    <>
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="min-w-0">
          <p className="font-medium wrap-anywhere">{loan.borrower}</p>
          <p className="text-2xl font-semibold tabular-nums">
            {formatPeso(loan.amount)}
          </p>
        </div>
        <LoanStatus loan={loan} />
      </div>
      <LoanProgress loan={loan} />

      {canEdit && loan.balance > 0 && (
        <PaymentForm loan={loan} onSaved={onPaid} />
      )}

      <h3 className="mt-5 mb-1 font-semibold">Payments</h3>
      <PaymentHistory loan={loan} onDelete={onDeletePayment} />

      <h3 className="mt-5 mb-1 font-semibold">Loan</h3>
      <dl className="divide-y divide-line text-sm">
        {rows
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-2.5">
              <dt className="shrink-0 text-ink-soft">{label}</dt>
              <dd className="text-right font-medium wrap-anywhere">{value}</dd>
            </div>
          ))}
      </dl>

      {onDelete && loan.payments.length === 0 && (
        <button
          type="button"
          onClick={() => onDelete(loan)}
          className="btn btn-secondary w-full mt-4"
        >
          <span className="flex items-center gap-2 text-danger-ink">
            <Icon name="trash" />
            Delete loan
          </span>
        </button>
      )}
    </>
  );
}

export default LoanDetails;
