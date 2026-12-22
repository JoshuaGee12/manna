import { useEffect, useState } from "react";
import axios from "axios";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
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
  const [year, setYear] = useState(String(new Date().getFullYear()));

  const [monthlyReport, setMonthlyReport] = useState(null);
  const [yearlyReport, setYearlyReport] = useState(null);

  const [incharges, setIncharges] = useState([]);
  const [selectedInchargeId, setSelectedInchargeId] = useState("");
  const [detailedInchargeReport, setDetailedInchargeReport] = useState(null);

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

  const fetchIncharges = async () => {
    const res = await axios.get("http://localhost:5000/api/incharges");
    setIncharges(res.data);
  };

  useEffect(() => {
    fetchIncharges();
  }, []);

  const fetchMonthlyReport = async () => {
    const res = await axios.get(
      `http://localhost:5000/api/reports/monthly?month=${month}&year=${year}`,
    );

    setMonthlyReport(res.data);
  };

  const fetchYearlyReport = async () => {
    const res = await axios.get(
      `http://localhost:5000/api/reports/yearly?year=${year}`,
    );

    setYearlyReport(res.data);
  };

  const fetchDetailedInchargeReport = async () => {
    const res = await axios.get(
      `http://localhost:5000/api/reports/incharge-detailed?incharge_id=${selectedInchargeId}&month=${month}&year=${year}`,
    );

    setDetailedInchargeReport(res.data);
  };
  const downloadDetailedReportPdf = async () => {
    const element = document.getElementById("detailed-incharge-report");

    const clonedElement = element.cloneNode(true);

    clonedElement.style.backgroundColor = "#ffffff";
    clonedElement.style.color = "#000000";
    clonedElement.style.padding = "32px";
    clonedElement.style.width = "900px";

    clonedElement.querySelectorAll("*").forEach((el) => {
      el.style.color = "#000000";
      el.style.backgroundColor = "#ffffff";
      el.style.borderColor = "#000000";
      el.style.boxShadow = "none";
    });

    const hiddenContainer = document.createElement("div");
    hiddenContainer.style.position = "fixed";
    hiddenContainer.style.left = "-9999px";
    hiddenContainer.style.top = "0";
    hiddenContainer.style.backgroundColor = "#ffffff";
    hiddenContainer.appendChild(clonedElement);

    document.body.appendChild(hiddenContainer);

    const canvas = await html2canvas(clonedElement, {
      scale: 2,
      backgroundColor: "#ffffff",
    });

    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("portrait", "mm", "a4");

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const imgWidth = pageWidth;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    pdf.save(`${detailedInchargeReport.incharge}-${year}-${month}-report.pdf`);

    document.body.removeChild(hiddenContainer);
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-blue-700 mb-6">Reports</h1>

      {/* Monthly Report */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <h2 className="text-xl font-bold mb-4">Monthly Report</h2>

        <div className="flex flex-wrap gap-4 mb-4">
          <select
            className="border p-2 rounded"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          >
            {monthNames.map((item, index) => (
              <option key={item} value={String(index + 1).padStart(2, "0")}>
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

      {/* Yearly Report */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <h2 className="text-xl font-bold mb-4">Yearly Report</h2>

        <div className="flex flex-wrap gap-4 mb-4">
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
            <h2 className="text-xl font-bold mb-4">Income vs Expenses Chart</h2>

            <div className="w-full h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={yearlyReport.monthlyBreakdown}>
                  <XAxis
                    dataKey="month"
                    tickFormatter={(value) => shortMonthNames[value - 1]}
                  />

                  <YAxis />

                  <Tooltip
                    formatter={(value) => `₱${Number(value).toFixed(2)}`}
                  />

                  <Legend />

                  <Bar dataKey="income" name="Income" fill="#16a34a" />

                  <Bar dataKey="expenses" name="Expenses" fill="#dc2626" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 mb-10">
            <h2 className="text-xl font-bold mb-4">Monthly Breakdown</h2>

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
                    <td className="border p-2">{monthNames[item.month - 1]}</td>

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

      {/* Detailed Incharge Report */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <h2 className="text-xl font-bold mb-4">Detailed Incharge Report</h2>

        <div className="flex flex-wrap gap-4 mb-4">
          <select
            className="border p-2 rounded"
            value={selectedInchargeId}
            onChange={(e) => setSelectedInchargeId(e.target.value)}
          >
            <option value="">Select Incharge</option>

            {incharges.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name}
              </option>
            ))}
          </select>

          <select
            className="border p-2 rounded"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          >
            <option value="all">Whole Year</option>

            {monthNames.map((item, index) => (
              <option key={item} value={String(index + 1).padStart(2, "0")}>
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
            onClick={fetchDetailedInchargeReport}
            disabled={!selectedInchargeId}
            className="bg-purple-700 text-white px-4 py-2 rounded disabled:bg-gray-400"
          >
            Generate Detailed Report
          </button>
        </div>
      </div>

      {detailedInchargeReport && (
        <>
          {/* BUTTON OUTSIDE PDF AREA */}
          <div className="flex justify-end mb-4">
            <button
              onClick={downloadDetailedReportPdf}
              className="bg-blue-700 text-white px-4 py-2 rounded"
            >
              Download PDF
            </button>
          </div>

          {/* PDF AREA */}
          <div
            id="detailed-incharge-report"
            className="bg-white rounded-xl shadow-md p-8 mb-8"
          >
            <div
              style={{
                textAlign: "center",
                marginBottom: "32px",
                paddingTop: "12px",
                lineHeight: "1.6",
              }}
            >
              <h1
                style={{
                  fontSize: "22px",
                  fontWeight: "700",
                  margin: "0 0 8px 0",
                  lineHeight: "1.8",
                  paddingTop: "6px",
                  paddingBottom: "6px",
                }}
              >
                {detailedInchargeReport.incharge}
              </h1>

              <h2
                style={{
                  fontSize: "18px",
                  fontWeight: "600",
                  margin: "0 0 6px 0",
                  lineHeight: "1.6",
                }}
              >
                Income and Expense Report
              </h2>

              <p
                style={{
                  fontSize: "14px",
                  color: "#374151",
                  margin: 0,
                  lineHeight: "1.6",
                }}
              >
                {month === "all"
                  ? `January - December ${year}`
                  : `${monthNames[Number(month) - 1]} ${year}`}
              </p>
            </div>

            {detailedInchargeReport.totalIncome === 0 &&
              detailedInchargeReport.totalExpenses === 0 && (
                <div className="bg-yellow-100 border border-yellow-300 text-yellow-800 p-4 rounded mb-6">
                  No transactions found for this incharge and selected period.
                </div>
              )}

            <div className="border-t border-b py-3 mb-4 flex justify-between font-bold">
              <span>ACCOUNT</span>
              <span>TOTAL</span>
            </div>

            {/* INCOME */}
            <div className="mb-8">
              <h3 className="font-bold text-lg mb-3">Income</h3>

              {detailedInchargeReport.incomeByCategory.length === 0 && (
                <p className="text-gray-500 mb-4">No income transactions.</p>
              )}

              {detailedInchargeReport.incomeByCategory.map((category) => (
                <div key={category.category} className="mb-5">
                  <div className="flex justify-between font-semibold border-b pb-1">
                    <span>{category.category}</span>

                    <span>₱{Number(category.total).toFixed(2)}</span>
                  </div>

                  <div className="ml-6 mt-2 space-y-2 text-sm text-gray-600">
                    {category.transactions.map((transaction) => (
                      <div
                        key={transaction.id}
                        className="grid grid-cols-4 gap-2"
                      >
                        <span>{transaction.transaction_date}</span>

                        <span>
                          {transaction.description || "No description"}
                        </span>

                        <span>{transaction.payment_method || "N/A"}</span>

                        <span className="text-right font-medium">
                          ₱{Number(transaction.amount).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <div className="border-t pt-2 flex justify-between font-bold">
                <span>Total Income</span>

                <span>
                  ₱{Number(detailedInchargeReport.totalIncome).toFixed(2)}
                </span>
              </div>
            </div>

            {/* EXPENSES */}
            <div className="mb-8">
              <h3 className="font-bold text-lg mb-3">Expenses</h3>

              {detailedInchargeReport.expensesByCategory.length === 0 && (
                <p className="text-gray-500 mb-4">No expense transactions.</p>
              )}

              {detailedInchargeReport.expensesByCategory.map((category) => (
                <div key={category.category} className="mb-5">
                  <div className="flex justify-between font-semibold border-b pb-1">
                    <span>{category.category}</span>

                    <span>₱{Number(category.total).toFixed(2)}</span>
                  </div>

                  <div className="ml-6 mt-2 space-y-2 text-sm text-gray-600">
                    {category.transactions.map((transaction) => (
                      <div
                        key={transaction.id}
                        className="grid grid-cols-4 gap-2"
                      >
                        <span>{transaction.transaction_date}</span>

                        <span>
                          {transaction.description || "No description"}
                        </span>

                        <span>{transaction.payment_method || "N/A"}</span>

                        <span className="text-right font-medium">
                          ₱{Number(transaction.amount).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <div className="border-t pt-2 flex justify-between font-bold">
                <span>Total Expenses</span>

                <span>
                  ₱{Number(detailedInchargeReport.totalExpenses).toFixed(2)}
                </span>
              </div>
            </div>

            {/* BALANCE */}
            <div className="border-t-4 border-gray-700 pt-4 flex justify-between text-xl font-bold">
              <span>Net Balance</span>

              <span>₱{Number(detailedInchargeReport.balance).toFixed(2)}</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Reports;
