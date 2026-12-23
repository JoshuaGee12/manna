import { MONTHS, formatPeso } from "../lib/format";

const CARDS = [
  { key: "income", label: "Income", goodWhen: 1 },
  { key: "expenses", label: "Expenses", goodWhen: -1 },
  { key: "balance", label: "Balance", goodWhen: 1 },
];

function Comparison({ now, before, goodWhen, monthName }) {
  // Whole centavos, so tiny rounding differences do not show.
  const change = Math.round((now - before) * 100) / 100;
  if (change === 0) {
    return <span className="text-ink-soft">Same as {monthName}</span>;
  }
  const isGood = Math.sign(change) === goodWhen;
  return (
    <span
      className={`font-semibold ${isGood ? "text-brand-ink" : "text-expense-ink"}`}
    >
      {formatPeso(Math.abs(change))} {change > 0 ? "more" : "less"} than{" "}
      {monthName}
    </span>
  );
}

// One list on phones, three cards on anything wider. month is 1-12.
function MonthCards({ summary, month }) {
  const lastMonthName = MONTHS[(month + 10) % 12];

  return (
    <section>
      <h2 className="mb-3 font-semibold">{MONTHS[month - 1]} so far</h2>
      <ul className="card px-5 py-1 divide-y divide-line md:grid md:grid-cols-3 md:gap-4 md:divide-y-0 md:border-0 md:bg-transparent md:p-0">
        {CARDS.map(({ key, label, goodWhen }) => (
          <li
            key={key}
            className="flex flex-wrap items-center justify-between gap-x-4 py-3 md:block md:rounded-[18px] md:border md:border-line md:bg-surface md:p-5"
          >
            <p className="md:text-sm md:text-ink-soft">{label}</p>
            <p className="text-lg font-semibold tabular-nums md:my-0.5 md:text-2xl md:tracking-tight">
              {summary ? formatPeso(summary.thisMonth[key]) : "–"}
            </p>
            <p className="w-full min-h-5 text-[13px] tabular-nums">
              {summary &&
                (summary.lastMonth.transactions === 0 ? (
                  <span className="text-ink-soft">
                    No records in {lastMonthName}
                  </span>
                ) : (
                  <Comparison
                    now={summary.thisMonth[key]}
                    before={summary.lastMonth[key]}
                    goodWhen={goodWhen}
                    monthName={lastMonthName}
                  />
                ))}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default MonthCards;
