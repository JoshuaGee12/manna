import { useState } from "react";
import axios from "axios";
import { errorMessage } from "../lib/errors";
import { formatPeso } from "../lib/format";
import { today } from "../lib/period";
import { Field, FormError, PaymentMethodSelect } from "./ui";

// Goes inside a Modal. borrowers are names used before, offered while typing.
// incharges come with the balance each one holds.
function LoanForm({ borrowers, incharges, cashOnHand, onSaved, onCancel }) {
  const [formData, setFormData] = useState({
    borrower: "",
    amount: "",
    loan_date: today(),
    incharge_id: "",
    payment_method: "Cash",
    purpose: "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await axios.post("/api/loans", {
        ...formData,
        amount: Number(formData.amount),
      });
      onSaved();
    } catch (err) {
      console.error(err);
      setError(errorMessage(err));
      setSaving(false);
    }
  };

  const lender = incharges.find(({ id }) => id === formData.incharge_id);
  const available = lender ? lender.balance : cashOnHand;
  const tooMuch =
    typeof available === "number" && Number(formData.amount) > available;

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Borrower">
          <input
            type="text"
            name="borrower"
            list="borrowers"
            autoComplete="off"
            value={formData.borrower}
            onChange={handleChange}
            required
            className="input"
          />
          <datalist id="borrowers">
            {borrowers.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
        </Field>

        <Field label="Amount (₱)">
          <input
            type="number"
            name="amount"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            value={formData.amount}
            onChange={handleChange}
            required
            className="input"
          />
        </Field>

        <Field label="Incharge (fund from)">
          <select
            name="incharge_id"
            value={formData.incharge_id}
            onChange={handleChange}
            required
            className="input"
          >
            <option value="">Select incharge</option>
            {incharges.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name} ({formatPeso(person.balance)})
              </option>
            ))}
          </select>
        </Field>

        <Field label="Date released">
          <input
            type="date"
            name="loan_date"
            max={today()}
            value={formData.loan_date}
            onChange={handleChange}
            required
            className="input"
          />
        </Field>

        <Field label="Payment method">
          <PaymentMethodSelect
            name="payment_method"
            value={formData.payment_method}
            onChange={handleChange}
          />
        </Field>

        <Field label="Purpose" optional>
          <input
            type="text"
            name="purpose"
            value={formData.purpose}
            onChange={handleChange}
            className="input"
          />
        </Field>
      </div>

      {tooMuch && (
        <p
          role="status"
          className="mt-4 rounded-[10px] bg-expense-soft px-4 py-3 text-sm text-expense-ink"
        >
          This is more than{" "}
          {lender ? `what ${lender.name} holds` : "the cash on hand"},{" "}
          {formatPeso(available)}. You can still save it.
        </p>
      )}
      <FormError>{error}</FormError>

      <div className="flex flex-col sm:flex-row sm:justify-end gap-3 mt-6">
        <button type="button" onClick={onCancel} className="btn btn-secondary">
          Cancel
        </button>
        <button type="submit" disabled={saving} className="btn btn-primary">
          {saving ? "Saving…" : "Save loan"}
        </button>
      </div>
    </form>
  );
}

export default LoanForm;
