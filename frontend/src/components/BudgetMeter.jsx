import { formatPeso } from "../lib/format";
import Meter from "./Meter";

function BudgetMeter({ budget }) {
  const { name, limit, spent } = budget;
  const hasLimit = limit !== null;
  const over = hasLimit && spent > limit;
  const percent = hasLimit ? Math.round((spent / limit) * 100) : 0;

  return (
    <div>
      <div className="flex flex-wrap justify-between gap-x-4 text-sm">
        <p className="font-medium wrap-anywhere">{name}</p>
        <p className="tabular-nums">
          <span className="font-semibold">{formatPeso(spent)}</span>
          <span className="text-ink-soft">
            {hasLimit ? ` of ${formatPeso(limit)}` : " spent, no limit"}
          </span>
        </p>
      </div>
      {hasLimit && (
        <>
          <div className="mt-2">
            <Meter
              label={`${name} budget used`}
              percent={percent}
              color={over ? "bg-danger" : "bg-income"}
            />
          </div>
          <p
            className={`mt-1.5 text-[13px] ${over ? "font-semibold text-danger-ink" : "text-ink-soft"}`}
          >
            {over
              ? `${formatPeso(spent - limit)} over the limit`
              : `${formatPeso(limit - spent)} left`}
          </p>
        </>
      )}
    </div>
  );
}

export default BudgetMeter;
