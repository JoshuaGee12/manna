import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import BudgetMeter from "../components/BudgetMeter";
import HeroPanel from "../components/HeroPanel";
import Icon from "../components/Icon";
import { CategoryTile } from "../components/TransactionParts";
import { Field, FormError, Modal, PageHeader } from "../components/ui";
import { errorMessage } from "../lib/errors";
import {
  MONTH_OPTIONS,
  currentMonth,
  currentYear,
  formatPeso,
} from "../lib/format";

const sum = (items, key) => items.reduce((total, item) => total + item[key], 0);

function BudgetRow({ budget, canEdit, onEdit }) {
  return (
    <li className="flex items-center gap-4 px-5 py-4">
      <CategoryTile type="expense" category={budget.name} />
      <div className="flex-1 min-w-0">
        <BudgetMeter budget={budget} />
      </div>
      {canEdit && (
        <button
          type="button"
          onClick={onEdit}
          className="icon-btn"
          aria-label={`Set limit for ${budget.name}`}
          title="Set limit"
        >
          <Icon name="edit" />
        </button>
      )}
    </li>
  );
}

function Budgets({ canEdit }) {
  const [month, setMonth] = useState(currentMonth);
  const [year, setYear] = useState(currentYear);
  const [budgets, setBudgets] = useState(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const isYear = /^\d{4}$/.test(year);

  useEffect(() => {
    if (!isYear) return undefined;
    let active = true;
    axios
      .get("/api/budgets", { params: { month, year } })
      .then((res) => {
        if (!active) return;
        setBudgets(res.data);
        setError("");
      })
      .catch((err) => active && setError(errorMessage(err)));
    return () => {
      active = false;
    };
  }, [month, year, isYear, version]);

  const openForm = ({ category_id, name, limit }) => {
    setFormError("");
    setEditing({ category_id, name, hadLimit: limit !== null, amount: limit ?? "" });
  };

  const save = async (amount) => {
    setFormError("");
    setSaving(true);
    try {
      await axios.put(`/api/budgets/${editing.category_id}`, { amount });
      setEditing(null);
      setVersion(version + 1);
      toast.success(amount === null ? "Limit removed." : "Limit saved.");
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const limited = (budgets || []).filter(({ limit }) => limit !== null);
  const totalLimit = sum(limited, "limit");
  const totalSpent = sum(limited, "spent");
  const left = totalLimit - totalSpent;

  return (
    <div>
      <PageHeader
        title="Budgets"
        description="Monthly spending limits for expense categories"
      >
        <div className="flex gap-3">
          <select
            aria-label="Month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="input"
          >
            {MONTH_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <input
            type="number"
            aria-label="Year"
            min="1900"
            max="2100"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="input"
            style={{ width: "96px" }}
          />
        </div>
      </PageHeader>

      <FormError>{error}</FormError>

      {budgets && !error && (
        <>
          {limited.length > 0 && (
            <HeroPanel
              className="mb-4"
              title={left < 0 ? "Over the limit" : "Left to spend"}
              value={formatPeso(Math.abs(left))}
              stats={[
                { label: "Total limit", value: formatPeso(totalLimit) },
                { label: "Spent", value: formatPeso(totalSpent) },
              ]}
            />
          )}

          <div className="card">
            {budgets.length === 0 ? (
              <p className="px-5 py-10 text-center text-sm text-ink-soft">
                No expense categories yet. Add one on the Categories page first.
              </p>
            ) : (
              <ul className="divide-y divide-line">
                {budgets.map((budget) => (
                  <BudgetRow
                    key={budget.category_id}
                    budget={budget}
                    canEdit={canEdit}
                    onEdit={() => openForm(budget)}
                  />
                ))}
              </ul>
            )}
          </div>
        </>
      )}

      <Modal
        open={Boolean(editing)}
        title={`Monthly limit: ${editing?.name ?? ""}`}
        onClose={() => setEditing(null)}
        width="420px"
      >
        {editing && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              save(Number(editing.amount));
            }}
          >
            <Field label="Limit per month (₱)">
              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="0.00"
                value={editing.amount}
                onChange={(e) =>
                  setEditing({ ...editing, amount: e.target.value })
                }
                required
                className="input"
              />
            </Field>
            <p className="mt-1.5 text-[13px] text-ink-soft">
              The same limit applies to every month.
            </p>

            <FormError>{formError}</FormError>

            <div className="flex flex-wrap justify-end gap-3 mt-6">
              {editing.hadLimit && (
                <button
                  type="button"
                  onClick={() => save(null)}
                  disabled={saving}
                  className="btn btn-secondary mr-auto"
                >
                  Remove limit
                </button>
              )}
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="btn btn-primary"
              >
                Save
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

export default Budgets;
