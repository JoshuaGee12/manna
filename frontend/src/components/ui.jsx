import { useEffect, useId, useRef } from "react";
import Icon from "./Icon";

export function PageHeader({ title, description, children }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && (
          <p className="mt-1 text-sm text-ink-soft">{description}</p>
        )}
      </div>
      {children}
    </header>
  );
}

export function Field({ label, optional, className = "", children }) {
  return (
    <label className={`block ${className}`}>
      <span className="block mb-1.5 text-sm font-medium">
        {label}
        {optional && (
          <span className="font-normal text-ink-soft"> (optional)</span>
        )}
      </span>
      {children}
    </label>
  );
}

export function PaymentMethodSelect(props) {
  return (
    <select className="input" {...props}>
      <option value="Cash">Cash</option>
      <option value="GCash">GCash</option>
      <option value="Bank Transfer">Bank Transfer</option>
      <option value="Check">Check</option>
    </select>
  );
}

export function EmptyRow({ colSpan, children }) {
  return (
    <tr>
      <td colSpan={colSpan}>
        <p className="py-8 text-center text-ink-soft">{children}</p>
      </td>
    </tr>
  );
}

export function Pager({ page, totalPages, onChange }) {
  const pages = Math.max(totalPages, 1);

  return (
    <div className="flex items-center justify-between gap-3 px-5 py-3 border-t border-line">
      <p className="text-sm text-ink-soft">
        Page {page} of {pages}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
          className="btn btn-secondary"
        >
          <Icon name="left" size={16} />
          Prev
        </button>
        <button
          type="button"
          onClick={() => onChange(page + 1)}
          disabled={page >= pages}
          className="btn btn-secondary"
        >
          Next
          <Icon name="right" size={16} />
        </button>
      </div>
    </div>
  );
}

export function FormError({ children }) {
  if (!children) return null;
  return (
    <p
      role="alert"
      className="mt-4 rounded-[10px] bg-danger-soft px-4 py-3 text-sm text-danger-ink"
    >
      {children}
    </p>
  );
}

export function Modal({ open, title, onClose, width, children }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // React also reports the closing of a dialog inside this one.
  const handleClose = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <dialog
      ref={ref}
      className="dialog"
      style={width ? { "--dialog-width": width } : undefined}
      aria-labelledby={titleId}
      onClose={handleClose}
    >
      <div className="flex items-center justify-between gap-4 px-6 pt-5">
        <h2 id={titleId} className="text-lg font-semibold">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="icon-btn -mr-2"
          aria-label="Close"
        >
          <Icon name="close" />
        </button>
      </div>
      <div className="px-6 pt-4 pb-6">{children}</div>
    </dialog>
  );
}

export function ConfirmDelete({
  open,
  title,
  message,
  action = "Delete",
  onCancel,
  onConfirm,
}) {
  return (
    <Modal open={open} title={title} onClose={onCancel} width="420px">
      <p className="text-sm text-ink-soft">{message}</p>
      <div className="flex justify-end gap-3 mt-6">
        <button type="button" onClick={onCancel} className="btn btn-secondary">
          Cancel
        </button>
        <button type="button" onClick={onConfirm} className="btn btn-danger">
          {action}
        </button>
      </div>
    </Modal>
  );
}
