import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import IncomeExpenseChart from "../components/IncomeExpenseChart";
import { EmptyRow, PageHeader, Stat, TypeBadge } from "../components/ui";
import { currentYear, formatDate, formatPeso } from "../lib/format";

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [recent, setRecent] = useState(null);

  const fetchDashboard = async () => {
    try {
      const [summaryRes, chartRes, recentRes] = await Promise.all([
        axios.get("http://localhost:5000/api/reports/dashboard"),
        axios.get("http://localhost:5000/api/reports/dashboard-chart"),
        axios.get("http://localhost:5000/api/transactions", {
          params: { page: 1, limit: 5 },
        }),
      ]);

      setSummary(summaryRes.data);
      setChartData(chartRes.data);
      setRecent(recentRes.data.data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load the dashboard. Is the backend running?");
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const peso = (value) => (summary ? formatPeso(value) : "–");

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Totals across all recorded transactions"
      />

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="rounded-[14px] bg-brand text-white p-5">
          <p className="text-sm">Current balance</p>
          <p className="mt-2 text-4xl font-semibold tracking-tight">
            {peso(summary?.balance)}
          </p>
        </div>
        <Stat
          label="Total income"
          value={peso(summary?.totalIncome)}
          dot="bg-income"
        />
        <Stat
          label="Total expenses"
          value={peso(summary?.totalExpenses)}
          dot="bg-expense"
        />
        <Stat label="Transactions" value={summary?.totalTransactions ?? "–"} />
      </div>

      <section className="card p-5 mt-4">
        <div className="flex items-center justify-between gap-4 mb-3">
          <h2 className="font-semibold">
            Income and expenses, {currentYear()}
          </h2>
          <Link
            to="/reports"
            className="text-sm font-semibold text-brand-ink hover:underline"
          >
            View reports
          </Link>
        </div>
        <IncomeExpenseChart data={chartData} />
      </section>

      <section className="card mt-4">
        <div className="flex items-center justify-between gap-4 px-5 pt-5 pb-2">
          <h2 className="font-semibold">Latest transactions</h2>
          <Link
            to="/transactions"
            className="text-sm font-semibold text-brand-ink hover:underline"
          >
            View all
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th className="hidden sm:table-cell">Type</th>
                <th className="num">Amount</th>
              </tr>
            </thead>
            <tbody>
              {recent?.map((item) => (
                <tr key={item.id}>
                  <td className="whitespace-nowrap">
                    {formatDate(item.transaction_date)}
                  </td>
                  <td>
                    {item.description || item.categories?.name || "–"}
                    <div className="sm:hidden mt-1">
                      <TypeBadge type={item.type} />
                    </div>
                  </td>
                  <td className="hidden sm:table-cell">
                    <TypeBadge type={item.type} />
                  </td>
                  <td className="num font-semibold">
                    {formatPeso(item.amount)}
                  </td>
                </tr>
              ))}
              {recent?.length === 0 && (
                <EmptyRow colSpan={4}>No transactions yet.</EmptyRow>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
