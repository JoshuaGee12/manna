import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import Icon from "../components/Icon";
import {
  ConfirmDelete,
  EmptyRow,
  Field,
  PageHeader,
} from "../components/ui";

function Incharges({ canEdit }) {
  const [incharges, setIncharges] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    contact_no: "",
  });

  const fetchIncharges = async () => {
    try {
      const res = await axios.get("/api/incharges");
      setIncharges(res.data);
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
      toast.error("Failed to delete incharge!");
    }
  };

  return (
    <div>
      <PageHeader
        title="Incharges"
        description="People responsible for recorded transactions"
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

      <div className="card overflow-x-auto">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Contact no.</th>
              {canEdit && (
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {incharges.map((person) => (
              <tr key={person.id}>
                <td className="font-medium">{person.name}</td>
                <td>
                  {person.contact_no || "–"}
                </td>
                {canEdit && (
                  <td className="text-right">
                    <button
                      type="button"
                      onClick={() => setDeleting(person)}
                      className="icon-btn icon-btn-danger"
                      aria-label={`Delete ${person.name}`}
                      title="Delete"
                    >
                      <Icon name="trash" />
                    </button>
                  </td>
                )}
              </tr>
            ))}
            {loaded && incharges.length === 0 && (
              <EmptyRow colSpan={3}>
                No incharges yet. {canEdit && "Add the first one above."}
              </EmptyRow>
            )}
          </tbody>
        </table>
      </div>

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
