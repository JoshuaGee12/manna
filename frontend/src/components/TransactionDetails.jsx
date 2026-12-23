import { formatDay } from "../lib/format";
import Icon from "./Icon";
import { CategoryTile, SignedAmount } from "./TransactionParts";
import { Modal } from "./ui";

// Leave out onEdit and onDelete for people who may only look.
function TransactionDetails({ transaction, onClose, onEdit, onDelete }) {
  const rows = transaction && [
    ["Date", formatDay(transaction.transaction_date)],
    ["Category", transaction.categories?.name],
    ["Incharge", transaction.incharges?.name],
    ["Payment method", transaction.payment_method],
    ["Reference no.", transaction.reference_no],
    ["Added by", transaction.recorder?.full_name],
  ];

  return (
    <Modal
      open={Boolean(transaction)}
      title="Transaction"
      onClose={onClose}
      width="440px"
    >
      {transaction && (
        <>
          <div className="flex items-center gap-3.5">
            <CategoryTile
              type={transaction.type}
              category={transaction.categories?.name}
            />
            <div className="min-w-0">
              <p className="font-medium wrap-anywhere">
                {transaction.description || "No description"}
              </p>
              <p className="text-xl">
                <SignedAmount
                  type={transaction.type}
                  amount={transaction.amount}
                />
              </p>
            </div>
          </div>

          <dl className="mt-4 divide-y divide-line text-sm">
            {rows
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-2.5">
                  <dt className="shrink-0 text-ink-soft">{label}</dt>
                  <dd className="text-right font-medium wrap-anywhere">
                    {value}
                  </dd>
                </div>
              ))}
          </dl>

          {onEdit && (
            <div className="grid grid-cols-2 gap-3 mt-5">
              <button
                type="button"
                onClick={() => onEdit(transaction)}
                className="btn btn-secondary h-12"
              >
                <Icon name="edit" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete(transaction)}
                className="btn btn-secondary h-12"
              >
                <span className="flex items-center gap-2 text-danger-ink">
                  <Icon name="trash" />
                  Delete
                </span>
              </button>
            </div>
          )}
        </>
      )}
    </Modal>
  );
}

export default TransactionDetails;
