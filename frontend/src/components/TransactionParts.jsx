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

// Expects transactions sorted by date. detailed also shows the incharge, the
// reference and who added it. renderActions adds buttons to each one.
export function TransactionList({ transactions, detailed, renderActions }) {
  return (
    <div className="space-y-3">
      {groupByDay(transactions).map(({ date, items }) => (
        <div key={date}>
          <h3 className="text-[13px] font-semibold text-ink-soft">
            {formatDay(date)}
          </h3>
          <ul>
            {items.map((item) => {
              const category = item.categories?.name;
              return (
                <li key={item.id} className="flex items-center gap-3.5 py-2">
                  <CategoryTile type={item.type} category={category} />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium wrap-anywhere">
                      {item.description || category || "No description"}
                    </p>
                    <p className="text-[13px] text-ink-soft">
                      {[
                        item.description && category,
                        detailed && item.incharges?.name,
                        item.payment_method,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                    {detailed && <TransactionNotes transaction={item} />}
                  </div>
                  <div className="flex flex-col items-end">
                    <SignedAmount type={item.type} amount={item.amount} />
                    {renderActions?.(item)}
                  </div>
                </li>
              );
            })}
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
