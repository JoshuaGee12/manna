import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import {
  EmptyRow,
  FormError,
  PageHeader,
  Pager,
  TypeBadge,
} from "../components/ui";
import { errorMessage } from "../lib/errors";
import { formatDate, formatDateTime, formatPeso } from "../lib/format";

function Trash() {
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [restoring, setRestoring] = useState(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    axios
      .get("/api/trash", { params: { page } })
      .then((res) => {
        if (!active) return;
        setResult(res.data);
        setError("");
      })
      .catch((err) => active && setError(errorMessage(err)));
    return () => {
      active = false;
    };
  }, [page, version]);

  const handleRestore = async (id) => {
    setRestoring(id);
    try {
      await axios.post(`/api/trash/${id}/restore`);
      toast.success("Transaction restored.");
      // Step back a page when its last row was just restored.
      if (result.data.length === 1 && page > 1) setPage(page - 1);
      else setVersion(version + 1);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setRestoring(null);
    }
  };

  return (
    <div>
      <PageHeader
        title="Trash"
        description="Deleted transactions. They are not counted in any total."
      >
        <Link to="/transactions" className="btn btn-secondary">
          Back to transactions
        </Link>
      </PageHeader>

      <FormError>{error}</FormError>

      {result && (
        <div className="card">
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Transaction</th>
                  <th className="hidden md:table-cell">Deleted</th>
                  <th className="num">Amount</th>
                  <th>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {result.data.map((entry) => {
                  const { id, record } = entry;
                  const deleted = `${entry.deleted_by_name}, ${formatDateTime(entry.deleted_at)}`;
                  return (
                    <tr key={id}>
                      <td>
                        <p className="font-medium">
                          {record.description || "No description"}
                        </p>
                        <p className="mb-1 text-[13px] text-ink-soft">
                          {[
                            formatDate(record.transaction_date),
                            entry.category_name,
                          ]
                            .filter(Boolean)
                            .join(", ")}
                        </p>
                        <TypeBadge type={record.type} />
                        <p className="md:hidden mt-1 text-[13px] text-ink-soft">
                          Deleted by {deleted}
                        </p>
                      </td>
                      <td className="hidden md:table-cell">{deleted}</td>
                      <td className="num font-semibold">
                        {formatPeso(record.amount)}
                      </td>
                      <td className="text-right">
                        <button
                          type="button"
                          onClick={() => handleRestore(id)}
                          disabled={restoring === id}
                          className="btn btn-secondary"
                        >
                          Restore
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {result.data.length === 0 && (
                  <EmptyRow colSpan={4}>The trash is empty.</EmptyRow>
                )}
              </tbody>
            </table>
          </div>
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

export default Trash;
