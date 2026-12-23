import { useEffect, useState } from "react";
import axios from "axios";
import Icon from "../components/Icon";
import { FormError, PageHeader } from "../components/ui";
import { formatDate, formatDateTime, formatPeso } from "../lib/format";

const formatValue = (label, value) => {
  if (value === null || value === undefined) return "none";
  if (label === "Amount") return formatPeso(value);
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
        setError(
          err.response?.data?.message ||
            "Something went wrong. Please try again.",
        );
      });
    return () => {
      active = false;
    };
  }, [page]);

  const totalPages = Math.max(result?.pagination.totalPages || 1, 1);

  return (
    <div>
      <PageHeader
        title="Activity"
        description="Who added, changed or deleted what"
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
              <li key={entry.id} className="px-5 py-3.5 wrap-anywhere">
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
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between gap-3 px-5 py-3 border-t border-line">
            <p className="text-sm text-ink-soft">
              Page {page} of {totalPages}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPage(page - 1)}
                disabled={page <= 1}
                className="btn btn-secondary"
              >
                <Icon name="left" size={16} />
                Prev
              </button>
              <button
                type="button"
                onClick={() => setPage(page + 1)}
                disabled={page >= totalPages}
                className="btn btn-secondary"
              >
                Next
                <Icon name="right" size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Activity;
