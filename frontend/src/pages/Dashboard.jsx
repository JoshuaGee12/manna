import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import AddButton from "../components/AddButton";
import Avatar from "../components/Avatar";
import Balance from "../components/Balance";
import BudgetMeter from "../components/BudgetMeter";
import HeroPanel from "../components/HeroPanel";
import Icon from "../components/Icon";
import IncomeExpenseChart from "../components/IncomeExpenseChart";
import { TransactionList } from "../components/TransactionParts";
import { PageHeader } from "../components/ui";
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
    <HeroPanel
      title={`${MONTHS[month - 1]} balance`}
      value={peso(summary?.thisMonth.balance)}
      note={summary ? compareMonths(summary, lastMonthName) : ""}
      stats={[
        { label: "Income", value: peso(summary?.thisMonth.income) },
        { label: "Expenses", value: peso(summary?.thisMonth.expenses) },
        { label: "Total funds", value: peso(summary?.balance) },
        // Only while members owe something, when cash differs from the total.
        ...(summary?.onLoan > 0
          ? [
              { label: "Out on loan", value: peso(summary.onLoan) },
              { label: "Cash on hand", value: peso(summary.cashOnHand) },
            ]
          : []),
      ]}
    />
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

// Who holds the money now, the largest amount first.
function InchargesCard({ balances }) {
  const holders = balances
    .filter(({ records }) => records > 0)
    .sort((a, b) => b.balance - a.balance);
  if (holders.length === 0) return null;

  return (
    <section className="card p-6 mt-4">
      <CardHeader title="Cash held by incharges" to="/incharges" link="See all" />
      <ul className="grid gap-x-10 gap-y-4 sm:grid-cols-2 xl:grid-cols-3">
        {holders.map(({ id, name, balance }) => (
          <li key={id ?? "unassigned"} className="flex items-center gap-3.5">
            <Avatar name={name ?? "?"} />
            <p className="flex-1 min-w-0 font-medium wrap-anywhere">
              {name ?? "Unassigned"}
            </p>
            <Balance balance={balance} />
          </li>
        ))}
      </ul>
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
      <TransactionList transactions={transactions || []} />
    </section>
  );
}

function Dashboard({ name, canEdit }) {
  const [summary, setSummary] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [recent, setRecent] = useState(null);
  const [budgets, setBudgets] = useState(null);
  const [balances, setBalances] = useState([]);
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
      load("incharges/balances", {}, setBalances),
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

      <InchargesCard balances={balances} />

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
