import { columnName, createXlsx } from "./xlsx";

const text = (value) => (value ? { text: value } : null);
const amountOf = (type) => (row) =>
  row.type === type ? { number: Number(row.amount) } : null;

const COLUMNS = [
  { title: "Date", width: 14, cell: (row) => ({ date: row.transaction_date }) },
  { title: "Description", width: 36, cell: (row) => text(row.description) },
  { title: "Category", width: 22, cell: (row) => text(row.categories?.name) },
  { title: "Incharge", width: 22, cell: (row) => text(row.incharges?.name) },
  { title: "Payment", width: 15, cell: (row) => text(row.payment_method) },
  { title: "Reference", width: 16, cell: (row) => text(row.reference_no) },
  { title: "Added by", width: 20, cell: (row) => text(row.recorder?.full_name) },
  { title: "Income", width: 15, cell: amountOf("income") },
  { title: "Expense", width: 15, cell: amountOf("expense") },
];

const INCOME = COLUMNS.findIndex(({ title }) => title === "Income");
const EXPENSE = INCOME + 1;

const sumOf = (rows, type) =>
  rows
    .filter((row) => row.type === type)
    .reduce((sum, row) => sum + Number(row.amount), 0);

export const buildTransactionsXlsx = (transactions) => {
  const lastRow = transactions.length + 1;
  const income = sumOf(transactions, "income");
  const expense = sumOf(transactions, "expense");

  // SUBTOTAL(109) adds up only the rows Excel shows, so it follows the filters.
  const total = (column, number) => ({
    formula: `SUBTOTAL(109,${columnName(column)}2:${columnName(column)}${lastRow})`,
    number,
    bold: true,
  });
  const summaryRow = (label, ...cells) => {
    const row = Array(COLUMNS.length).fill(null);
    row[0] = { text: label, bold: true };
    row.splice(INCOME, cells.length, ...cells);
    return row;
  };

  return createXlsx({
    sheetName: "Transactions",
    widths: COLUMNS.map(({ width }) => width),
    filterRows: lastRow,
    rows: [
      COLUMNS.map(({ title }) => ({ text: title, bold: true })),
      ...transactions.map((row) => COLUMNS.map(({ cell }) => cell(row))),
      [],
      summaryRow("Total", total(INCOME, income), total(EXPENSE, expense)),
      summaryRow("Balance", {
        formula: `${columnName(INCOME)}${lastRow + 2}-${columnName(EXPENSE)}${lastRow + 2}`,
        number: income - expense,
        bold: true,
      }),
    ],
  });
};

export const downloadTransactionsXlsx = (transactions, fileName) => {
  const file = new Blob([buildTransactionsXlsx(transactions)], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
};
