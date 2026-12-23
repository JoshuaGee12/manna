import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import AddButton from "../components/AddButton";
import CardHeader from "../components/CardHeader";
import HeroPanel from "../components/HeroPanel";
import HoldersCard from "../components/HoldersCard";
import Icon from "../components/Icon";
import IncomeExpenseChart from "../components/IncomeExpenseChart";
import MonthCards from "../components/MonthCards";
import SpendingCard from "../components/SpendingCard";
import { CategoryTile, SignedAmount } from "../components/TransactionParts";
import { PageHeader } from "../components/ui";
import {
  currentMonth,
  currentYear,
  formatDate,
  formatDay,
  formatPeso,
} from "../lib/format";
import { verseOfTheDay } from "../lib/verses";

const QUICK_ADD = [
  { label: "Income", to: "/transactions", type: "income" },
  { label: "Expense", to: "/transactions", type: "expense" },
  { label: "Loan", to: "/loans" },
];

const greeting = (hour) => {
  if (hour < 12) return "Good morning";
  return hour < 18 ? "Good afternoon" : "Good evening";
};

function CashPanel({ summary, verse }) {
  const peso = (value) => (summary ? formatPeso(value) : "–");

  return (
    <HeroPanel
      title="Cash on hand"
      value={peso(summary?.cashOnHand)}
      stats={[
        { label: "Total funds", value: peso(summary?.balance) },
        { label: "Out on loan", value: peso(summary?.onLoan) },
      ]}
      verse={verse}
    />
  );
}

function LatestTransactions({ transactions }) {
  return (
    <section className="card p-5 md:p-6">
      <CardHeader
        title="Latest transactions"
        to="/transactions"
        link="View all"
      />
      {transactions?.length === 0 && (
        <p className="py-6 text-sm text-ink-soft">No transactions yet.</p>
      )}
      {/* Phones show three, to keep the page short. */}
      <ul className="space-y-4">
        {transactions?.map((item) => (
          <li
            key={item.id}
            className="flex items-center gap-3.5 max-md:nth-[n+4]:hidden"
          >
            <CategoryTile type={item.type} category={item.categories?.name} />
            <div className="flex-1 min-w-0">
              <p className="font-medium wrap-anywhere">
                {item.description || item.categories?.name || "No description"}
              </p>
              <p className="text-[13px] text-ink-soft wrap-anywhere">
                {[formatDate(item.transaction_date), item.incharges?.name]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
            <SignedAmount type={item.type} amount={item.amount} />
          </li>
        ))}
      </ul>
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
  const openForm = ({ to, type }) =>
    navigate(to, { state: { add: true, type } });

  return (
    <div className="pb-16 lg:pb-0">
      <PageHeader
        title={[greeting(now.getHours()), firstName].filter(Boolean).join(", ")}
        description={formatDay(now)}
      />

      <CashPanel summary={summary} verse={verseOfTheDay(now)} />

      {/* Phones have the round button in the corner instead. */}
      {canEdit && (
        <div className="hidden lg:flex gap-3 mt-4">
          {QUICK_ADD.map((option, index) => (
            <button
              key={option.label}
              type="button"
              onClick={() => openForm(option)}
              aria-label={`Add ${option.label.toLowerCase()}`}
              className={`btn ${index === 0 ? "btn-primary" : "btn-secondary"}`}
            >
              <Icon name="plus" />
              {option.label}
            </button>
          ))}
        </div>
      )}

      <div className="mt-6 space-y-4">
        <MonthCards summary={summary} month={Number(currentMonth())} />
        <HoldersCard balances={balances} />
        <div className="grid gap-4 lg:grid-cols-2">
          <SpendingCard
            budgets={budgets}
            expenses={summary?.thisMonth.expenses}
          />
          <LatestTransactions transactions={recent} />
        </div>
        <section className="card p-5 md:p-6">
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
      </div>

      {canEdit && (
        <AddButton onClick={() => openForm({ to: "/transactions" })} />
      )}
    </div>
  );
}

export default Dashboard;
