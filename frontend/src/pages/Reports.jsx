import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import HeroPanel from "../components/HeroPanel";
import Icon from "../components/Icon";
import IncomeExpenseChart from "../components/IncomeExpenseChart";
import SummaryDocument from "../components/SummaryDocument";
import { CategoryTile } from "../components/TransactionParts";
import { Field, PageHeader } from "../components/ui";
import {
  MONTHS,
  MONTH_OPTIONS,
  currentMonth,
  currentYear,
  formatDate,
  formatPeso,
} from "../lib/format";
import { isFullYear } from "../lib/period";
import { downloadReportPdf } from "../lib/reportPdf";

const TABS = [
  { id: "monthly", label: "Monthly" },
  { id: "yearly", label: "Yearly" },
  { id: "incharge", label: "By incharge" },
];

const periodLabel = ({ month, year }) =>
  month === "all"
    ? `January - December ${year}`
    : `${MONTHS[Number(month) - 1]} ${year}`;

// Nothing until the choices are complete.
const reportPath = ({ tab, month, year, inchargeId, inchargeMonth }) => {
  if (!isFullYear(year)) return null;
  if (tab === "monthly") {
    return `/api/reports/monthly?month=${month}&year=${year}`;
  }
  if (tab === "yearly") return `/api/reports/yearly?year=${year}`;
  if (!inchargeId) return null;
  return `/api/reports/incharge-detailed?incharge_id=${inchargeId}&month=${inchargeMonth}&year=${year}`;
};

function ReportPanel({ title, report }) {
  return (
    <HeroPanel
      title={title}
      value={formatPeso(report.balance)}
      stats={[
        { label: "Income", value: formatPeso(report.totalIncome) },
        { label: "Expenses", value: formatPeso(report.totalExpenses) },
        { label: "Transactions", value: report.totalTransactions },
      ]}
    />
  );
}

function CategoryTotals({ title, type, categories }) {
  return (
    <section className="card p-5">
      <h3 className="font-semibold mb-2">{title}</h3>
      {categories.length === 0 ? (
        <p className="py-2 text-sm text-ink-soft">None this month.</p>
      ) : (
        <ul className="divide-y divide-line text-sm">
          {categories.map(({ category, total }) => (
            <li key={category} className="flex items-center gap-3.5 py-2.5">
              <CategoryTile type={type} category={category} />
              <span className="flex-1 min-w-0 wrap-anywhere">{category}</span>
              <span className="font-semibold tabular-nums">
                {formatPeso(total)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

// data-page-break marks where the PDF may start a new page. Titles are left
// unmarked when they must stay with the row below them, and totals with the row
// above.
function ReportSection({ title, categories, total }) {
  return (
    <section className="mb-8" data-page-break>
      <h3 className="font-bold text-lg mb-3">{title}</h3>

      {categories.length === 0 && (
        <p className="text-ink-soft mb-4">
          No {title.toLowerCase()} transactions.
        </p>
      )}

      {categories.map((category, categoryIndex) => (
        <div
          key={category.category}
          className="mb-5"
          data-page-break={categoryIndex > 0 || undefined}
        >
          <div className="flex justify-between gap-4 font-semibold border-b border-line pb-1.5">
            <span>{category.category}</span>
            <span className="tabular-nums">{formatPeso(category.total)}</span>
          </div>

          <div className="sm:ml-6 mt-2 space-y-2 text-sm text-ink-soft">
            {category.transactions.map((transaction, index) => (
              <div
                key={transaction.id}
                data-page-break={index > 0 || undefined}
                className="grid grid-cols-2 sm:grid-cols-4 gap-x-2"
              >
                <span>{formatDate(transaction.transaction_date)}</span>
                <span>{transaction.description || "No description"}</span>
                <span>{transaction.payment_method || "N/A"}</span>
                <span className="text-right font-medium tabular-nums">
                  {formatPeso(transaction.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      ))}

      <div className="border-t border-line-strong pt-2 flex justify-between gap-4 font-bold">
        <span>Total {title.toLowerCase()}</span>
        <span className="tabular-nums">{formatPeso(total)}</span>
      </div>
    </section>
  );
}

function Reports() {
  const [choices, setChoices] = useState(() => ({
    tab: "monthly",
    month: currentMonth(),
    year: currentYear(),
    inchargeId: "",
    inchargeMonth: "all",
  }));
  const { tab, month, year, inchargeId, inchargeMonth } = choices;

  const choose = (changes) => setChoices({ ...choices, ...changes });

  // The report on screen, and the tab it belongs to.
  const [shown, setShown] = useState({ tab: null, report: null });
  const path = reportPath(choices);

  const [incharges, setIncharges] = useState([]);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    axios
      .get("/api/incharges")
      .then((res) => setIncharges(res.data))
      .catch((error) => {
        console.error(error);
        toast.error("Failed to load the incharges!");
      });
  }, []);

  // Shows the report as soon as something is chosen.
  useEffect(() => {
    if (!path) return undefined;

    // Turns false when something else is chosen before this one has loaded.
    let current = true;
    axios
      .get(path)
      .then((res) => current && setShown({ tab, report: res.data }))
      .catch((error) => {
        if (!current) return;
        console.error(error);
        setShown({ tab: null, report: null });
        toast.error("Failed to load the report data!");
      });

    return () => {
      current = false;
    };
  }, [path, tab]);

  const downloadPdf = async (elementId, fileName) => {
    setExporting(true);

    try {
      await downloadReportPdf(document.getElementById(elementId), fileName);
    } catch (error) {
      console.error(error);
      toast.error("Failed to create the PDF!");
    } finally {
      setExporting(false);
    }
  };

  const pdfButton = (elementId, name) => (
    <button
      type="button"
      onClick={() => downloadPdf(elementId, `${name}-report.pdf`)}
      disabled={exporting}
      className="btn btn-secondary"
    >
      <Icon name="download" />
      {exporting ? "Preparing PDF" : "Download PDF"}
    </button>
  );

  const reportFor = (id) => (shown.tab === id ? shown.report : null);
  const monthlyReport = reportFor("monthly");
  const yearlyReport = reportFor("yearly");
  const report = inchargeId ? reportFor("incharge") : null;

  return (
    <div>
      <PageHeader
        title="Reports"
        description="Summaries by month, by year, or by incharge"
      />

      <div
        role="group"
        aria-label="Report type"
        className="inline-flex gap-1 p-1 mb-4 rounded-xl bg-track"
      >
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            onClick={() => choose({ tab: id })}
            className={`h-9 px-4 rounded-lg text-sm font-semibold transition-colors ${
              tab === id
                ? "bg-surface text-ink shadow-sm"
                : "text-ink-soft hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div
        className="card p-5 mb-4 flex flex-wrap items-end gap-4"
      >
        {tab === "incharge" && (
          <Field label="Incharge" className="flex-1 min-w-48">
            <select
              className="input"
              value={inchargeId}
              onChange={(e) => choose({ inchargeId: e.target.value })}
            >
              <option value="">Select incharge</option>
              {incharges.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name}
                </option>
              ))}
            </select>
          </Field>
        )}

        {tab !== "yearly" && (
          <Field label="Month" className="flex-1 min-w-40">
            <select
              className="input"
              value={tab === "monthly" ? month : inchargeMonth}
              onChange={(e) =>
                choose(
                  tab === "monthly"
                    ? { month: e.target.value }
                    : { inchargeMonth: e.target.value },
                )
              }
            >
              {tab === "incharge" && <option value="all">Whole year</option>}
              {MONTH_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
        )}

        <Field label="Year" className="flex-1 min-w-28 max-w-xs">
          <input
            className="input"
            type="number"
            value={year}
            onChange={(e) => choose({ year: e.target.value })}
            onBlur={() => {
              if (!isFullYear(year)) choose({ year: currentYear() });
            }}
          />
        </Field>
      </div>

      {tab === "incharge" && !inchargeId && (
        <p className="py-10 text-center text-sm text-ink-soft">
          Select an incharge to see their report.
        </p>
      )}

      {tab === "monthly" && monthlyReport && (
        <section>
          <div className="flex flex-wrap items-center justify-between gap-3 mt-8 mb-3">
            <h2 className="font-semibold">{periodLabel(monthlyReport)}</h2>
            {pdfButton(
              "monthly-report",
              `${monthlyReport.year}-${monthlyReport.month}`,
            )}
          </div>
          <ReportPanel title="Balance" report={monthlyReport} />
          <div className="grid items-start gap-4 mt-4 lg:grid-cols-2">
            <CategoryTotals
              title="Income by category"
              type="income"
              categories={monthlyReport.incomeByCategory}
            />
            <CategoryTotals
              title="Expenses by category"
              type="expense"
              categories={monthlyReport.expensesByCategory}
            />
          </div>
          <SummaryDocument
            id="monthly-report"
            period={periodLabel(monthlyReport)}
            report={monthlyReport}
          />
        </section>
      )}

      {tab === "yearly" && yearlyReport && (
        <section>
          <div className="flex flex-wrap items-center justify-between gap-3 mt-8 mb-3">
            <h2 className="font-semibold">Year {yearlyReport.year}</h2>
            {pdfButton("yearly-report", yearlyReport.year)}
          </div>
          <ReportPanel title="Balance" report={yearlyReport} />
          <SummaryDocument
            id="yearly-report"
            period={`Year ${yearlyReport.year}`}
            report={yearlyReport}
          />

          <div className="card p-5 mt-4">
            <h3 className="font-semibold mb-3">Income and expenses by month</h3>
            <IncomeExpenseChart data={yearlyReport.monthlyBreakdown} />
          </div>

          <div className="card mt-4 overflow-x-auto">
            <table className="table table-tight">
              <thead>
                <tr>
                  <th>Month</th>
                  <th className="num">Income</th>
                  <th className="num">Expenses</th>
                  <th className="num">Balance</th>
                </tr>
              </thead>
              <tbody>
                {yearlyReport.monthlyBreakdown.map((item) => (
                  <tr key={item.month}>
                    <td className="font-medium">{MONTHS[item.month - 1]}</td>
                    <td className="num">{formatPeso(item.income)}</td>
                    <td className="num">{formatPeso(item.expenses)}</td>
                    <td className="num font-semibold">
                      {formatPeso(item.balance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === "incharge" && report && (
        <>
          {/* Button stays outside the PDF area */}
          <div className="flex justify-end mb-4">
            {pdfButton(
              "detailed-incharge-report",
              `${report.incharge}-${report.year}-${report.month}`,
            )}
          </div>

          {/* PDF area */}
          <div id="detailed-incharge-report" className="card p-5 sm:p-8">
            <div className="text-center mb-8 leading-relaxed">
              <h2 className="text-[22px] font-bold py-1.5">
                {report.incharge}
              </h2>
              <p className="text-lg font-semibold mb-1.5">
                Income and Expense Report
              </p>
              <p className="text-sm text-ink-soft">{periodLabel(report)}</p>
            </div>

            {report.incomeByCategory.length === 0 &&
              report.expensesByCategory.length === 0 && (
                <p className="bg-expense-soft text-expense-ink p-4 rounded-[10px] mb-6">
                  No transactions found for this incharge and selected period.
                </p>
              )}

            <ReportSection
              title="Income"
              categories={report.incomeByCategory}
              total={report.totalIncome}
            />
            <ReportSection
              title="Expenses"
              categories={report.expensesByCategory}
              total={report.totalExpenses}
            />

            <div className="border-t-2 border-ink pt-4 flex justify-between gap-4 text-xl font-bold">
              <span>Net balance</span>
              <span className="tabular-nums">{formatPeso(report.balance)}</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Reports;
