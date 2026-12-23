import { categoryIcon } from "../lib/categoryIcon";
import { formatDay, formatPeso } from "../lib/format";
import Icon from "./Icon";

const TILE_COLORS = {
  income: "bg-brand-soft text-brand-ink",
  expense: "bg-expense-soft text-expense-ink",
};

export function CategoryTile({ type, category }) {
  return (
    <span
      className={`grid place-items-center size-10 shrink-0 rounded-xl ${TILE_COLORS[type]}`}
    >
      <Icon name={categoryIcon(category)} size={20} />
    </span>
  );
}

// Green with + for income, orange with − for expenses.
export function SignedAmount({ type, amount }) {
  const isIncome = type === "income";

  return (
    <span
      className={`font-semibold tabular-nums whitespace-nowrap ${
        isIncome ? "text-brand-ink" : "text-expense-ink"
      }`}
    >
      <span className="sr-only">{type} </span>
      {isIncome ? "+" : "−"}
      {formatPeso(amount)}
    </span>
  );
}

const groupByDay = (transactions) =>
  transactions.reduce((days, item) => {
    const last = days.at(-1);
    if (last?.date === item.transaction_date) last.items.push(item);
    else days.push({ date: item.transaction_date, items: [item] });
    return days;
  }, []);

function TransactionRow({ item, showIncharge }) {
  const category = item.categories?.name;

  return (
    <>
      <CategoryTile type={item.type} category={category} />
      <span className="flex-1 min-w-0">
        <span className="block font-medium wrap-anywhere">
          {item.description || category || "No description"}
        </span>
        <span className="block text-[13px] text-ink-soft">
          {[
            item.description && category,
            showIncharge && item.incharges?.name,
            item.payment_method,
          ]
            .filter(Boolean)
            .join(", ")}
        </span>
      </span>
      <SignedAmount type={item.type} amount={item.amount} />
    </>
  );
}

// Expects transactions sorted by date. With onOpen, each one can be tapped and
// also shows its incharge.
export function TransactionList({ transactions, onOpen }) {
  return (
    <div className="space-y-3">
      {groupByDay(transactions).map(({ date, items }) => (
        <div key={date}>
          <h3 className="text-[13px] font-semibold text-ink-soft">
            {formatDay(date)}
          </h3>
          <ul>
            {items.map((item) => (
              <li key={item.id}>
                {onOpen ? (
                  <button
                    type="button"
                    onClick={() => onOpen(item)}
                    aria-haspopup="dialog"
                    className="flex items-center gap-3.5 w-[calc(100%+1rem)] -mx-2 px-2 py-2.5 rounded-xl text-left hover:bg-hover active:bg-subtle"
                  >
                    <TransactionRow item={item} showIncharge />
                  </button>
                ) : (
                  <div className="flex items-center gap-3.5 py-2">
                    <TransactionRow item={item} />
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function TransactionNotes({ transaction }) {
  const { reference_no: reference, recorder } = transaction;

  return (
    <>
      {reference && (
        <p className="text-[13px] text-ink-soft wrap-anywhere">
          Ref. {reference}
        </p>
      )}
      {recorder && (
        <p className="text-[13px] text-ink-soft">
          Added by {recorder.full_name}
        </p>
      )}
    </>
  );
}
