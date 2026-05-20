import { useState } from "react";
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

function Reports() {
  const [month, setMonth] = useState("05");
  const [year, setYear] = useState("2026");

  const [monthlyReport, setMonthlyReport] = useState(null);
  const [yearlyReport, setYearlyReport] = useState(null);

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const shortMonthNames = [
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
  ];

  const fetchMonthlyReport = async () => {
    const res = await axios.get(
      `http://localhost:5000/api/reports/monthly?month=${month}&year=${year}`
    );

    setMonthlyReport(res.data);
  };

  const fetchYearlyReport = async () => {
    const res = await axios.get(
      `http://localhost:5000/api/reports/yearly?year=${year}`
    );

    setYearlyReport(res.data);
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-blue-700 mb-6">
        Reports
      </h1>

      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <h2 className="text-xl font-bold mb-4">
          Monthly Report
        </h2>

        <div className="flex gap-4 mb-4">
          <select
            className="border p-2 rounded"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          >
            {monthNames.map((item, index) => (
              <option
                key={item}
                value={String(index + 1).padStart(2, "0")}
              >
                {item}
              </option>
            ))}
          </select>

          <input
            className="border p-2 rounded"
            type="number"
            value={year}
            onChange={(e) => setYear(e.target.value)}
          />

          <button
            onClick={fetchMonthlyReport}
            className="bg-blue-700 text-white px-4 py-2 rounded"
          >
            Generate Monthly
          </button>
        </div>
      </div>

      {monthlyReport && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-gray-500">Income</h3>
            <h2 className="text-2xl font-bold text-green-600">
              ₱{Number(monthlyReport.totalIncome).toFixed(2)}
            </h2>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-gray-500">Expenses</h3>
            <h2 className="text-2xl font-bold text-red-600">
              ₱{Number(monthlyReport.totalExpenses).toFixed(2)}
            </h2>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-gray-500">Balance</h3>
            <h2 className="text-2xl font-bold text-blue-600">
              ₱{Number(monthlyReport.balance).toFixed(2)}
            </h2>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-gray-500">Transactions</h3>
            <h2 className="text-2xl font-bold text-purple-600">
              {Number(monthlyReport.totalTransactions).toFixed(0)}
            </h2>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <h2 className="text-xl font-bold mb-4">
          Yearly Report
        </h2>

        <div className="flex gap-4 mb-4">
          <input
            className="border p-2 rounded"
            type="number"
            value={year}
            onChange={(e) => setYear(e.target.value)}
          />

          <button
            onClick={fetchYearlyReport}
            className="bg-green-700 text-white px-4 py-2 rounded"
          >
            Generate Yearly
          </button>
        </div>
      </div>

      {yearlyReport && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-gray-500">Yearly Income</h3>
              <h2 className="text-2xl font-bold text-green-600">
                ₱{Number(yearlyReport.totalIncome).toFixed(2)}
              </h2>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-gray-500">Yearly Expenses</h3>
              <h2 className="text-2xl font-bold text-red-600">
                ₱{Number(yearlyReport.totalExpenses).toFixed(2)}
              </h2>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-gray-500">Yearly Balance</h3>
              <h2 className="text-2xl font-bold text-blue-600">
                ₱{Number(yearlyReport.balance).toFixed(2)}
              </h2>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-gray-500">Transactions</h3>
              <h2 className="text-2xl font-bold text-purple-600">
                {Number(yearlyReport.totalTransactions).toFixed(0)}
              </h2>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 mb-8">
            <h2 className="text-xl font-bold mb-4">
              Income vs Expenses Chart
            </h2>

            <div className="w-full h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={yearlyReport.monthlyBreakdown}>
                  <XAxis
                    dataKey="month"
                    tickFormatter={(value) =>
                      shortMonthNames[value - 1]
                    }
                  />

                  <YAxis />

                  <Tooltip
                    formatter={(value) =>
                      `₱${Number(value).toFixed(2)}`
                    }
                  />

                  <Legend />

                  <Bar
                    dataKey="income"
                    name="Income"
                    fill="#16a34a"
                  />

                  <Bar
                    dataKey="expenses"
                    name="Expenses"
                    fill="#dc2626"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold mb-4">
              Monthly Breakdown
            </h2>

            <table className="w-full border">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border p-2">Month</th>
                  <th className="border p-2">Income</th>
                  <th className="border p-2">Expenses</th>
                  <th className="border p-2">Balance</th>
                </tr>
              </thead>

              <tbody>
                {yearlyReport.monthlyBreakdown.map((item) => (
                  <tr key={item.month}>
                    <td className="border p-2">
                      {monthNames[item.month - 1]}
                    </td>

                    <td className="border p-2">
                      ₱{Number(item.income).toFixed(2)}
                    </td>

                    <td className="border p-2">
                      ₱{Number(item.expenses).toFixed(2)}
                    </td>

                    <td className="border p-2">
                      ₱{Number(item.balance).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export default Reports;