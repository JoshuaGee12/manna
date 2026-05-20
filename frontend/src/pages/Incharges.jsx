import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

function Incharges() {
  const [incharges, setIncharges] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    contact_no: "",
  });

  const fetchIncharges = async () => {
    const res = await axios.get("http://localhost:5000/api/incharges");
    setIncharges(res.data);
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
      await axios.post("http://localhost:5000/api/incharges", formData);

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

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this incharge?"
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(`http://localhost:5000/api/incharges/${id}`);

      toast.success("Incharge deleted successfully!");

      fetchIncharges();
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete incharge!");
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-blue-700 mb-6">
        Incharges
      </h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow-md p-6 mb-8"
      >
        <h2 className="text-xl font-bold mb-4">Add Incharge</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            name="name"
            placeholder="Full name"
            value={formData.name}
            onChange={handleChange}
            required
            className="border p-2 rounded"
          />

          <input
            type="text"
            name="contact_no"
            placeholder="Contact No."
            value={formData.contact_no}
            onChange={handleChange}
            className="border p-2 rounded"
          />

          <button
            type="submit"
            className="bg-blue-700 text-white px-4 py-2 rounded"
          >
            Add Incharge
          </button>
        </div>
      </form>

      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">Incharge List</h2>

        <table className="w-full border">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2 text-left">Name</th>
              <th className="border p-2 text-left">Contact No.</th>
              <th className="border p-2 text-left">Action</th>
            </tr>
          </thead>

          <tbody>
            {incharges.map((person) => (
              <tr key={person.id}>
                <td className="border p-2">{person.name}</td>
                <td className="border p-2">
                  {person.contact_no || "N/A"}
                </td>
                <td className="border p-2">
                  <button
                    onClick={() => handleDelete(person.id)}
                    className="bg-red-600 text-white px-3 py-1 rounded"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {incharges.length === 0 && (
              <tr>
                <td className="border p-2 text-center" colSpan="3">
                  No incharges found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Incharges;