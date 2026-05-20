import { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

function Dashboard() {
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    balance: 0,
    totalTransactions: 0,
  });
  const [chartData, setChartData] = useState([]);

  const fetchDashboard = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/reports/dashboard",
      );

      setSummary(res.data);
      const chartRes = await axios.get(
        "http://localhost:5000/api/reports/dashboard-chart",
      );

      setChartData(chartRes.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  return (
    <div className="bg-gray-100 min-h-screen p-6">
      <h1 className="text-4xl font-bold text-blue-700 mb-8">Manna Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-gray-500 text-lg mb-2">Total Income</h3>

          <h2 className="text-3xl font-bold text-green-600">
            ₱{Number(summary.totalIncome).toFixed(2)}
          </h2>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-gray-500 text-lg mb-2">Total Expenses</h3>

          <h2 className="text-3xl font-bold text-red-600">
            ₱{Number(summary.totalExpenses).toFixed(2)}
          </h2>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-gray-500 text-lg mb-2">Current Balance</h3>

          <h2 className="text-3xl font-bold text-blue-600">
            ₱{Number(summary.balance).toFixed(2)}
          </h2>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-gray-500 text-lg mb-2">Transactions</h3>

          <h2 className="text-3xl font-bold text-purple-600">
            {summary.totalTransactions}
          </h2>
        </div>
      </div>
      <div className="bg-white rounded-xl shadow-md p-6 mt-8">
        <h2 className="text-2xl font-bold mb-6">Monthly Income vs Expenses</h2>

        <div className="w-full h-96">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis
                dataKey="month"
                tickFormatter={(month) =>
                  [
                    "Jan",
                    "Feb",
                    "Mar",
                    "Apr",
                    "May",
                    "Jun",
                    "Jul",
                    "Aug",
                    "Sep",
                    "Oct",
                    "Nov",
                    "Dec",
                  ][month - 1]
                }
              />

              <YAxis />

              <Tooltip formatter={(value) => `₱${Number(value).toFixed(2)}`} />

              <Legend />

              <Bar dataKey="income" name="Income" fill="#16a34a" />

              <Bar dataKey="expenses" name="Expenses" fill="#dc2626" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
