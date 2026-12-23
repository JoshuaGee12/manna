import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import AddButton from "../components/AddButton";
import BudgetMeter from "../components/BudgetMeter";
import Icon from "../components/Icon";
import IncomeExpenseChart from "../components/IncomeExpenseChart";
import WheatField from "../components/WheatField";
import { PageHeader } from "../components/ui";
import { categoryIcon } from "../lib/categoryIcon";
import {
  MONTHS,
  currentMonth,
  currentYear,
  formatDay,
  formatPeso,
} from "../lib/format";

const BUDGETS_SHOWN = 3;

const greeting = (hour) => {
  if (hour < 12) return "Good morning";
  return hour < 18 ? "Good afternoon" : "Good evening";
};

const compareMonths = ({ thisMonth, lastMonth }, lastMonthName) => {
  if (lastMonth.transactions === 0) return `No records in ${lastMonthName}`;
  // Whole centavos, so tiny rounding differences do not show.
  const change = Math.round((thisMonth.balance - lastMonth.balance) * 100) / 100;
  if (change === 0) return `Same as ${lastMonthName}`;
  return `${formatPeso(Math.abs(change))} ${change > 0 ? "more" : "less"} than ${lastMonthName}`;
};

const groupByDay = (transactions) =>
  transactions.reduce((days, item) => {
    const last = days.at(-1);
    if (last?.date === item.transaction_date) last.items.push(item);
    else days.push({ date: item.transaction_date, items: [item] });
    return days;
  }, []);

function CardHeader({ title, to, link }) {
  return (
    <div className="flex items-baseline justify-between gap-4 mb-4">
      <h2 className="font-semibold">{title}</h2>
      <Link
        to={to}
        className="text-sm font-semibold text-brand-ink hover:underline"
      >
        {link}
      </Link>
    </div>
  );
}

function MonthPanel({ summary }) {
  const month = Number(currentMonth());
  const lastMonthName = MONTHS[(month + 10) % 12];
  const peso = (value) => (summary ? formatPeso(value) : "–");

  return (
    <section className="relative overflow-hidden rounded-[18px] bg-deep text-white px-6 py-6 sm:px-8 sm:py-7 min-h-64 flex flex-col">
      <WheatField
        size="narrow"
        className="wheat-fade absolute -bottom-3 -right-24 h-[88%] sm:-right-3 sm:h-[112%]"
      />
      <div className="relative">
        <h2 className="text-deep-soft">{MONTHS[month - 1]} balance</h2>
        <p className="mt-2 mb-2.5 text-4xl sm:text-5xl xl:text-6xl/none font-semibold tracking-tight tabular-nums">
          {peso(summary?.thisMonth.balance)}
        </p>
        <p className="font-semibold text-gold min-h-6">
          {summary && compareMonths(summary, lastMonthName)}
        </p>
      </div>
      <dl className="relative mt-auto pt-7 flex flex-wrap gap-x-10 gap-y-3.5">
        {[
          ["Income", summary?.thisMonth.income],
          ["Expenses", summary?.thisMonth.expenses],
          ["Total funds", summary?.balance],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-[13px] text-deep-soft">{label}</dt>
            <dd className="text-xl font-semibold tabular-nums">
              {peso(value)}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function BudgetsCard({ budgets, canEdit }) {
  const watched = budgets
    ?.filter(({ limit }) => limit !== null)
    .sort((a, b) => b.spent / b.limit - a.spent / a.limit)
    .slice(0, BUDGETS_SHOWN);

  return (
    <section className="card p-6">
      <CardHeader title="Budgets to watch" to="/budgets" link="See all" />
      {watched?.length === 0 && (
        <p className="py-6 text-sm text-ink-soft">
          No spending limits yet.
          {canEdit && " Open Budgets to set the first one."}
        </p>
      )}
      <div className="space-y-5">
        {watched?.map((budget) => (
          <BudgetMeter key={budget.category_id} budget={budget} />
        ))}
      </div>
    </section>
  );
}

function LatestTransactions({ transactions }) {
  return (
    <section className="card p-6">
      <CardHeader
        title="Latest transactions"
        to="/transactions"
        link="View all"
      />
      {transactions?.length === 0 && (
        <p className="py-6 text-sm text-ink-soft">No transactions yet.</p>
      )}
      <div className="space-y-3">
        {groupByDay(transactions || []).map(({ date, items }) => (
          <div key={date}>
            <h3 className="text-[13px] font-semibold text-ink-soft">
              {formatDay(date)}
            </h3>
            <ul>
              {items.map((item) => {
                const isIncome = item.type === "income";
                const category = item.categories?.name;
                return (
                  <li key={item.id} className="flex items-center gap-3.5 py-2">
                    <span
                      className={`grid place-items-center size-10 shrink-0 rounded-xl ${
                        isIncome
                          ? "bg-brand-soft text-brand-ink"
                          : "bg-expense-soft text-expense-ink"
                      }`}
                    >
                      <Icon name={categoryIcon(category)} size={20} />
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium wrap-anywhere">
                        {item.description || category || "No description"}
                      </p>
                      <p className="text-[13px] text-ink-soft">
                        {[item.description && category, item.payment_method]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    </div>
                    <p
                      className={`font-semibold tabular-nums whitespace-nowrap ${
                        isIncome ? "text-brand-ink" : "text-expense-ink"
                      }`}
                    >
                      <span className="sr-only">{item.type} </span>
                      {isIncome ? "+" : "−"}
                      {formatPeso(item.amount)}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function Dashboard({ name, canEdit }) {
  const [summary, setSummary] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [recent, setRecent] = useState(null);
  const [budgets, setBudgets] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const year = currentYear();
    const month = currentMonth();
    const load = (path, params, onData) =>
      axios
        .get(`/api/${path}`, { params })
        .then((res) => active && onData(res.data));

    Promise.all([
      load("reports/dashboard", { year, month }, setSummary),
      load("reports/dashboard-chart", { year }, setChartData),
      load("transactions", { page: 1, limit: 5 }, (res) => setRecent(res.data)),
      load("budgets", { year, month }, setBudgets),
    ]).catch((error) => {
      console.error(error);
      if (active) toast.error("Some of the dashboard could not be loaded.");
    });

    return () => {
      active = false;
    };
  }, []);

  const now = new Date();
  // Accounts without a name use their email, which makes a poor greeting.
  const firstName = name && !name.includes("@") ? name.split(" ")[0] : "";
  const addTransaction = () =>
    navigate("/transactions", { state: { add: true } });

  return (
    <div className="pb-16 lg:pb-0">
      <PageHeader
        title={[greeting(now.getHours()), firstName].filter(Boolean).join(", ")}
        description={formatDay(now)}
      >
        {canEdit && (
          <button
            type="button"
            onClick={addTransaction}
            className="btn btn-primary hidden lg:inline-flex"
          >
            <Icon name="plus" />
            Add transaction
          </button>
        )}
      </PageHeader>

      <div className="grid gap-4 lg:grid-cols-[1.75fr_1fr]">
        <MonthPanel summary={summary} />
        <BudgetsCard budgets={budgets} canEdit={canEdit} />
      </div>

      <div className="grid gap-4 mt-4 xl:grid-cols-2">
        <section className="card p-6 flex flex-col">
          <CardHeader
            title={`Income and expenses, ${currentYear()}`}
            to="/reports"
            link="View reports"
          />
          <IncomeExpenseChart
            data={chartData}
            highlight={Number(currentMonth())}
          />
        </section>
        <LatestTransactions transactions={recent} />
      </div>

      {canEdit && <AddButton onClick={addTransaction} />}
    </div>
  );
}

export default Dashboard;
