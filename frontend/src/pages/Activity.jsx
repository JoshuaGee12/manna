import { useEffect, useState } from "react";
import axios from "axios";
import Icon from "../components/Icon";
import { FormError, PageHeader, Pager } from "../components/ui";
import { errorMessage } from "../lib/errors";
import { formatDate, formatDateTime, formatPeso } from "../lib/format";

const PESO_LABELS = ["Amount", "Monthly limit", "Balance left"];

const formatValue = (label, value) => {
  if (value === null || value === undefined) return "none";
  if (PESO_LABELS.includes(label)) return formatPeso(value);
  if (label === "Date") return formatDate(value);
  if (label === "Type" || label === "Role") {
    return value[0].toUpperCase() + value.slice(1);
  }
  return value;
};

// A change is stored as { from, to }. Anything else is a plain value, left out
// when the line above it already says the same.
const describeDetails = ({ details, summary }) =>
  Object.entries(details || {})
    .filter(([, value]) => value !== null && value !== summary)
    .map(([label, value]) =>
      typeof value === "object"
        ? `${label}: ${formatValue(label, value.from)} → ${formatValue(label, value.to)}`
        : `${label}: ${formatValue(label, value)}`,
    );

const ACTIONS = {
  added: { icon: "plus", color: "bg-brand-soft text-brand-ink" },
  restored: { icon: "restore", color: "bg-brand-soft text-brand-ink" },
  changed: { icon: "edit", color: "bg-subtle text-ink-soft" },
  deleted: { icon: "trash", color: "bg-danger-soft text-danger-ink" },
  removed: { icon: "trash", color: "bg-danger-soft text-danger-ink" },
};

function ActionTile({ action }) {
  const { icon, color } = ACTIONS[action] || ACTIONS.changed;
  return (
    <span
      className={`grid place-items-center size-10 shrink-0 rounded-xl ${color}`}
    >
      <Icon name={icon} />
    </span>
  );
}

function Activity() {
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    axios
      .get("/api/activity", { params: { page } })
      .then((res) => {
        if (!active) return;
        setResult(res.data);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(errorMessage(err));
      });
    return () => {
      active = false;
    };
  }, [page]);

  return (
    <div>
      <PageHeader
        title="Activity"
        description="Who added, changed, deleted or restored what"
      />

      <FormError>{error}</FormError>

      {result && (
        <div className="card">
          {result.data.length === 0 && (
            <p className="px-5 py-10 text-center text-sm text-ink-soft">
              Nothing yet. Changes will show up here from now on.
            </p>
          )}

          <ul className="divide-y divide-line text-sm">
            {result.data.map((entry) => (
              <li key={entry.id} className="flex gap-3.5 px-5 py-3.5 wrap-anywhere">
                <ActionTile action={entry.action} />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap justify-between gap-x-6 gap-y-0.5">
                    <p>
                      <span className="font-medium">{entry.user_name}</span>{" "}
                      {entry.action} {entry.item_type}{" "}
                      <span className="font-medium">
                        {entry.summary || "with no description"}
                      </span>
                    </p>
                    <time
                      dateTime={entry.created_at}
                      className="text-[13px] text-ink-soft whitespace-nowrap"
                    >
                      {formatDateTime(entry.created_at)}
                    </time>
                  </div>
                  <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-[13px] text-ink-soft">
                    {describeDetails(entry).map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ul>

          <Pager
            page={page}
            totalPages={result.pagination.totalPages}
            onChange={setPage}
          />
        </div>
      )}
    </div>
  );
}

export default Activity;
