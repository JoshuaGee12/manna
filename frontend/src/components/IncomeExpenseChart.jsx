import {
  BarChart,
  Bar,
  Cell,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  MONTHS,
  formatPeso,
  formatPesoCompact,
  shortMonth,
} from "../lib/format";

const SERIES = [
  { key: "income", label: "Income", color: "var(--color-income)" },
  { key: "expenses", label: "Expenses", color: "var(--color-expense)" },
];

const TICK = { fill: "var(--color-ink-soft)", fontSize: 12 };

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;

  return (
    <div className="card px-4 py-3 text-sm shadow-lg">
      <p className="font-semibold mb-1.5">{MONTHS[label - 1]}</p>
      {SERIES.map(({ key, label: name, color }) => (
        <p key={key} className="flex items-center gap-2 leading-6">
          <span
            className="size-2.5 rounded-full"
            style={{ backgroundColor: color }}
          />
          <span className="text-ink-soft">{name}</span>
          <span className="ml-auto pl-6 font-semibold tabular-nums">
            {formatPeso(row[key])}
          </span>
        </p>
      ))}
    </div>
  );
}

// highlight is the month (1-12) to show in full colour, with the others faded.
function IncomeExpenseChart({ data, highlight }) {
  return (
    <div className="flex flex-1 flex-col">
      <div className="flex gap-5 mb-4 text-sm text-ink-soft">
        {SERIES.map(({ key, label, color }) => (
          <span key={key} className="flex items-center gap-2">
            <span
              className="size-2.5 rounded-full"
              style={{ backgroundColor: color }}
            />
            {label}
          </span>
        ))}
      </div>

      {/* Grows to fill a taller card. */}
      <div className="relative flex-1 min-h-72">
        <div className="absolute inset-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              barGap={2}
              margin={{ top: 4, right: 0, bottom: 0, left: 0 }}
            >
              <CartesianGrid vertical={false} stroke="var(--color-line)" />
              <XAxis
                dataKey="month"
                tickFormatter={shortMonth}
                tick={TICK}
                tickLine={false}
                axisLine={{ stroke: "var(--color-line-strong)" }}
              />
              <YAxis
                tickFormatter={formatPesoCompact}
                tick={TICK}
                tickLine={false}
                axisLine={false}
                width={48}
              />
              <Tooltip
                content={<ChartTooltip />}
                cursor={{ fill: "var(--color-subtle)" }}
              />
              {SERIES.map(({ key, label, color }) => (
                <Bar
                  key={key}
                  dataKey={key}
                  name={label}
                  fill={color}
                  maxBarSize={20}
                  radius={[4, 4, 0, 0]}
                >
                  {data.map(({ month }) => (
                    <Cell
                      key={month}
                      fillOpacity={!highlight || month === highlight ? 1 : 0.4}
                    />
                  ))}
                </Bar>
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default IncomeExpenseChart;
