import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { errorMessage } from "../lib/errors";
import { Field, FormError, Modal } from "./ui";

const EMPTY_FORM = { current: "", next: "", repeat: "" };

function ChangePassword({ open, onClose }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const close = () => {
    setForm(EMPTY_FORM);
    setError("");
    onClose();
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.next !== form.repeat) {
      setError("The new passwords do not match.");
      return;
    }

    setError("");
    setSaving(true);
    try {
      await axios.post("/api/auth/password", {
        currentPassword: form.current,
        newPassword: form.next,
      });
      close();
      toast.success("Password changed.");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const passwordInput = (name, autoComplete, minLength) => (
    <input
      type="password"
      name={name}
      value={form[name]}
      onChange={handleChange}
      autoComplete={autoComplete}
      minLength={minLength}
      required
      className="input"
    />
  );

  return (
    <Modal open={open} title="Change password" onClose={close} width="420px">
      <form onSubmit={handleSubmit}>
        <div className="grid gap-4">
          <Field label="Current password">
            {passwordInput("current", "current-password")}
          </Field>
          <Field label="New password (at least 10 characters)">
            {passwordInput("next", "new-password", 10)}
          </Field>
          <Field label="Repeat new password">
            {passwordInput("repeat", "new-password", 10)}
          </Field>
        </div>
        <p className="mt-3 text-[13px] text-ink-soft">
          Your other devices will be signed out.
        </p>

        <FormError>{error}</FormError>

        <div className="flex justify-end gap-3 mt-6">
          <button type="button" onClick={close} className="btn btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn btn-primary">
            Change password
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default ChangePassword;
