import { formatPeso } from "../lib/format";
import CardHeader from "./CardHeader";
import Meter from "./Meter";

const SHOWN = 4;

const isOver = ({ limit, spent }) => limit !== null && spent > limit;

function LimitNote({ budget }) {
  const { limit, spent } = budget;
  if (limit === null) return null;
  if (isOver(budget)) {
    return (
      <span className="font-semibold text-danger-ink">
        {formatPeso(spent - limit)} over the limit
      </span>
    );
  }
  return (
    <span>
      {formatPeso(limit - spent)} left of {formatPeso(limit)}
    </span>
  );
}

// expenses is everything spent this month, which the bars are a share of.
function SpendingCard({ budgets, expenses }) {
  const spending = budgets
    ?.filter(({ spent }) => spent > 0)
    // A category over its limit always shows, even a small one.
    .sort((a, b) => isOver(b) - isOver(a) || b.spent - a.spent)
    .slice(0, SHOWN);

  return (
    <section className="card p-5 md:p-6">
      <CardHeader title="Top spending this month" to="/budgets" link="Budgets" />
      {spending?.length === 0 && (
        <p className="py-6 text-sm text-ink-soft">No expenses this month yet.</p>
      )}
      <ul className="space-y-4">
        {spending?.map((budget) => {
          const percent = expenses
            ? Math.round((budget.spent / expenses) * 100)
            : 0;
          return (
            <li key={budget.category_id}>
              <div className="flex justify-between gap-4 mb-1.5">
                <p className="wrap-anywhere">{budget.name}</p>
                <p className="font-semibold tabular-nums">
                  {formatPeso(budget.spent)}
                </p>
              </div>
              <Meter
                label={`${budget.name}, share of expenses`}
                percent={percent}
                color="bg-expense"
              />
              <p className="mt-1.5 flex flex-wrap justify-between gap-x-4 text-[13px] text-ink-soft tabular-nums">
                <span>{percent}% of expenses</span>
                <LimitNote budget={budget} />
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default SpendingCard;
