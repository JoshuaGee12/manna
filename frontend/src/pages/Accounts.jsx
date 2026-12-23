import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import Avatar from "../components/Avatar";
import Icon from "../components/Icon";
import {
  ConfirmDelete,
  Field,
  FormError,
  Modal,
  PageHeader,
} from "../components/ui";
import { errorMessage } from "../lib/errors";
import { formatDateTime } from "../lib/format";

const ROLES = [
  { value: "viewer", label: "Viewer", help: "Can look at records and reports" },
  { value: "editor", label: "Editor", help: "Can add, edit and delete records" },
  { value: "admin", label: "Admin", help: "Can do everything, including accounts" },
];

const roleLabel = (value) => ROLES.find((role) => role.value === value)?.label;

const EMPTY_FORM = { email: "", name: "", role: "viewer", password: "" };

function Accounts({ email: ownEmail }) {
  const [accounts, setAccounts] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [form, setForm] = useState(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(null);

  const loadAccounts = () =>
    axios
      .get("/api/accounts")
      .then((res) => {
        setAccounts(res.data);
        setLoadError("");
      })
      .catch((error) => setLoadError(errorMessage(error)));

  useEffect(() => {
    loadAccounts();
  }, []);

  const openForm = (values) => {
    setFormError("");
    setForm(values);
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSaving(true);

    const { id, email, name, role, password } = form;
    try {
      if (id) {
        await axios.put(`/api/accounts/${id}`, { name, role, password });
      } else {
        await axios.post("/api/accounts", { email, name, role, password });
      }
      setForm(null);
      toast.success(id ? "Account updated." : "Account added.");
      loadAccounts();
    } catch (error) {
      setFormError(errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async () => {
    const { id } = removing;
    setRemoving(null);

    try {
      await axios.delete(`/api/accounts/${id}`);
      toast.success("Account removed.");
      loadAccounts();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <div>
      <PageHeader
        title="Accounts"
        description="People who can sign in, and what they can do"
      >
        <button
          type="button"
          onClick={() => openForm(EMPTY_FORM)}
          className="btn btn-primary"
        >
          <Icon name="plus" />
          Add account
        </button>
      </PageHeader>

      <FormError>{loadError}</FormError>

      {accounts && (
        <div className="card overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Person</th>
                <th>Role</th>
                <th className="hidden md:table-cell">Last sign-in</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((account) => (
                <tr key={account.id}>
                  <td className="break-all">
                    <div className="flex items-center gap-3.5">
                      <span className="hidden sm:block">
                        <Avatar name={account.name || account.email} />
                      </span>
                      <div>
                        <p className="font-medium">
                          {account.name || account.email}
                        </p>
                        {account.name && (
                          <p className="text-[13px] text-ink-soft">
                            {account.email}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>{roleLabel(account.role)}</td>
                  <td className="hidden md:table-cell whitespace-nowrap">
                    {account.last_sign_in_at
                      ? formatDateTime(account.last_sign_in_at)
                      : "Never"}
                  </td>
                  <td>
                    <div className="flex justify-end">
                      {account.email === ownEmail ? (
                        <span className="text-ink-soft">You</span>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              openForm({ ...account, password: "" })
                            }
                            className="icon-btn"
                            aria-label={`Edit ${account.email}`}
                            title="Edit"
                          >
                            <Icon name="edit" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setRemoving(account)}
                            className="icon-btn icon-btn-danger"
                            aria-label={`Remove ${account.email}`}
                            title="Remove"
                          >
                            <Icon name="trash" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={Boolean(form)}
        title={form?.id ? "Edit account" : "Add account"}
        onClose={() => setForm(null)}
        width="480px"
      >
        {form && (
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4">
              <Field label="Email">
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  disabled={Boolean(form.id)}
                  autoComplete="off"
                  className="input disabled:opacity-60"
                />
              </Field>

              <Field label="Name">
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  maxLength={80}
                  autoComplete="off"
                  className="input"
                />
              </Field>

              <fieldset>
                <legend className="mb-1.5 text-sm font-medium">Role</legend>
                <div className="grid gap-2">
                  {ROLES.map(({ value, label, help }) => (
                    <label
                      key={value}
                      className="flex items-start gap-3 rounded-[10px] border border-line px-3 py-2.5 text-sm cursor-pointer has-checked:border-brand-ink has-checked:bg-brand-soft"
                    >
                      <input
                        type="radio"
                        name="role"
                        value={value}
                        checked={form.role === value}
                        onChange={handleChange}
                        className="mt-0.5 size-4 accent-brand"
                      />
                      <span>
                        <span className="block font-medium">{label}</span>
                        <span className="text-ink-soft">{help}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div>
                <Field label={form.id ? "New password" : "Password"} optional>
                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    minLength={10}
                    autoComplete="new-password"
                    className="input"
                  />
                </Field>
                <p className="mt-1.5 text-[13px] text-ink-soft">
                  {form.id
                    ? "Leave blank to keep the current one."
                    : "At least 10 characters. Leave blank if they will sign in with Google."}
                </p>
              </div>
            </div>

            <FormError>{formError}</FormError>

            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={() => setForm(null)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="btn btn-primary"
              >
                {form.id ? "Save changes" : "Add account"}
              </button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDelete
        open={Boolean(removing)}
        title="Remove account?"
        message={`${removing?.email} will no longer be able to use Manna. The records they added will stay.`}
        action="Remove"
        onCancel={() => setRemoving(null)}
        onConfirm={handleRemove}
      />
    </div>
  );
}

export default Accounts;
