import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import Avatar from "../components/Avatar";
import Balance from "../components/Balance";
import Icon from "../components/Icon";
import {
  ConfirmDelete,
  Field,
  PageHeader,
} from "../components/ui";
import { errorMessage } from "../lib/errors";
import { formatPeso } from "../lib/format";

function Breakdown({ totals }) {
  return (
    <p className="flex flex-wrap gap-x-3 text-[13px] text-ink-soft tabular-nums">
      <span>Income {formatPeso(totals.income)}</span>
      <span>Expenses {formatPeso(totals.expenses)}</span>
      {totals.onLoan > 0 && <span>Out on loan {formatPeso(totals.onLoan)}</span>}
    </p>
  );
}

function Incharges({ canEdit }) {
  const [incharges, setIncharges] = useState([]);
  const [balances, setBalances] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    contact_no: "",
  });

  const fetchIncharges = async () => {
    try {
      const [res, balancesRes] = await Promise.all([
        axios.get("/api/incharges"),
        axios.get("/api/incharges/balances"),
      ]);
      setIncharges(res.data);
      setBalances(balancesRes.data);
      setLoaded(true);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load incharges!");
    }
  };

  useEffect(() => {
    fetchIncharges();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await axios.post("/api/incharges", formData);

      toast.success("Incharge added successfully!");

      setFormData({
        name: "",
        contact_no: "",
      });

      fetchIncharges();
    } catch (error) {
      console.error(error);
      toast.error("Failed to add incharge!");
    }
  };

  const handleDelete = async () => {
    const { id } = deleting;
    setDeleting(null);

    try {
      await axios.delete(`/api/incharges/${id}`);

      toast.success("Incharge deleted successfully!");

      fetchIncharges();
    } catch (error) {
      console.error(error);
      toast.error(errorMessage(error));
    }
  };

  const balanceFor = (id) => balances.find((item) => item.id === id);
  const unassigned = balanceFor(null);
  const total = balances.reduce((sum, { balance }) => sum + balance, 0);

  return (
    <div>
      <PageHeader
        title="Incharges"
        description="Who is responsible for the money, and how much each one holds"
      />

      {canEdit && (
        <form onSubmit={handleSubmit} className="card p-5 mb-4">
          <h2 className="font-semibold mb-4">Add incharge</h2>
          <div className="flex flex-wrap items-end gap-4">
            <Field label="Full name" className="flex-[2] min-w-56">
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="input"
              />
            </Field>
            <Field label="Contact no." optional className="flex-1 min-w-44">
              <input
                type="text"
                name="contact_no"
                value={formData.contact_no}
                onChange={handleChange}
                className="input"
              />
            </Field>
            <button type="submit" className="btn btn-primary">
              <Icon name="plus" />
              Add incharge
            </button>
          </div>
        </form>
      )}

      {loaded && (
        <div className="card px-5 py-2">
          {incharges.length === 0 && (
            <p className="py-8 text-center text-sm text-ink-soft">
              No incharges yet. {canEdit && "Add the first one above."}
            </p>
          )}
          <ul className="divide-y divide-line">
            {incharges.map((person) => {
              const totals = balanceFor(person.id);
              return (
              <li key={person.id} className="flex items-center gap-3.5 py-3">
                <Avatar name={person.name} />
                <div className="flex-1 min-w-0">
                  <p className="font-medium wrap-anywhere">{person.name}</p>
                  <p className="text-[13px] text-ink-soft">
                    {person.contact_no || "No contact number"}
                  </p>
                  {totals && <Breakdown totals={totals} />}
                </div>
                {totals && <Balance balance={totals.balance} />}
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => setDeleting(person)}
                    className="icon-btn icon-btn-danger"
                    aria-label={`Delete ${person.name}`}
                    title="Delete"
                  >
                    <Icon name="trash" />
                  </button>
                )}
              </li>
              );
            })}
            {unassigned && (
              <li className="flex items-center gap-3.5 py-3">
                <Avatar name="?" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium">Unassigned</p>
                  <p className="text-[13px] text-ink-soft">
                    Older records without an incharge
                  </p>
                  <Breakdown totals={unassigned} />
                </div>
                <Balance balance={unassigned.balance} />
              </li>
            )}
            {balances.length > 0 && (
              <li className="flex justify-between gap-4 py-3 font-semibold">
                <p>Total cash on hand</p>
                <Balance balance={total} />
              </li>
            )}
          </ul>
        </div>
      )}

      <ConfirmDelete
        open={Boolean(deleting)}
        title="Delete incharge?"
        message={`"${deleting?.name}" will be permanently deleted.`}
        onCancel={() => setDeleting(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

export default Incharges;
