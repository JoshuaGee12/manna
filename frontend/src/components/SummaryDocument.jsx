import { MONTHS, formatPeso, shortMonth } from "../lib/format";

// Fixed colours, because the PDF is always black on white.
const SERIES = [
  { key: "income", label: "Income", color: "#1f7a55" },
  { key: "expenses", label: "Expenses", color: "#d17a24" },
];

function PrintChart({ months }) {
  const highest = Math.max(
    1,
    ...months.flatMap(({ income, expenses }) => [income, expenses]),
  );

  return (
    <div className="mt-8">
      <div className="flex gap-6 mb-4 text-sm">
        {SERIES.map(({ key, label, color }) => (
          <div key={key} className="flex items-center gap-2">
            {/* html2canvas draws text a little low, so lower this to match. */}
            <div className="relative top-2 size-3" data-print-color={color} />
            <div>{label}</div>
          </div>
        ))}
      </div>
      <div className="flex border-b border-line-strong">
        {months.map((item) => (
          <div
            key={item.month}
            className="flex flex-1 h-36 items-end justify-center gap-0.5"
          >
            {SERIES.map(({ key, color }) => (
              <div
                key={key}
                data-print-color={color}
                className="w-4"
                style={{ height: `${Math.max(0, item[key] / highest) * 100}%` }}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="flex text-sm text-center">
        {months.map(({ month }) => (
          <div key={month} className="flex-1 pt-1">
            {shortMonth(month)}
          </div>
        ))}
      </div>
    </div>
  );
}

function PrintCategories({ title, categories }) {
  return (
    <div className="mt-10">
      <h3 className="text-lg font-bold border-b border-line-strong pb-2">
        {title}
      </h3>
      {categories.length === 0 && <p className="pt-3">None this month.</p>}
      {categories.map(({ category, total }) => (
        <div
          key={category}
          className="flex justify-between gap-4 pt-3"
          data-page-break
        >
          <span>{category}</span>
          <span className="tabular-nums">{formatPeso(total)}</span>
        </div>
      ))}
    </div>
  );
}

// The PDF version of the monthly and yearly reports. It stays hidden on the
// page and does not depend on the screen size.
function SummaryDocument({ id, period, report }) {
  const months = report.monthlyBreakdown;

  return (
    <div className="hidden">
      <div id={id}>
        <div className="text-center mb-8 leading-relaxed">
          <h2 className="text-[22px] font-bold py-1.5">
            Income and Expense Report
          </h2>
          <p className="text-lg font-semibold">{period}</p>
        </div>

        <div className="space-y-3 text-base">
          <div className="flex justify-between">
            <span>Total income</span>
            <span className="tabular-nums">
              {formatPeso(report.totalIncome)}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Total expenses</span>
            <span className="tabular-nums">
              {formatPeso(report.totalExpenses)}
            </span>
          </div>
          <div className="flex justify-between border-t-2 border-ink pt-3 text-xl font-bold">
            <span>Net balance</span>
            <span className="tabular-nums">{formatPeso(report.balance)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Number of transactions</span>
            <span className="tabular-nums">{report.totalTransactions}</span>
          </div>
        </div>

        {report.incomeByCategory && (
          <>
            <PrintCategories
              title="Income by category"
              categories={report.incomeByCategory}
            />
            <PrintCategories
              title="Expenses by category"
              categories={report.expensesByCategory}
            />
          </>
        )}

        {months && (
          <>
            <PrintChart months={months} />
            {/* The space goes below, because html2canvas draws text low. */}
            <table className="table mt-6 [&_td]:pt-0.5 [&_td]:pb-2.5">
              <thead>
                <tr>
                  <th>Month</th>
                  <th className="num">Income</th>
                  <th className="num">Expenses</th>
                  <th className="num">Balance</th>
                </tr>
              </thead>
              <tbody>
                {months.map((item) => (
                  <tr key={item.month} data-page-break>
                    <td>{MONTHS[item.month - 1]}</td>
                    <td className="num">{formatPeso(item.income)}</td>
                    <td className="num">{formatPeso(item.expenses)}</td>
                    <td className="num">{formatPeso(item.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>
    </div>
  );
}

export default SummaryDocument;
