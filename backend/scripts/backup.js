// Saves every Manna table to files. It only reads from the database.
// Run from the backend folder: npm run backup
// To save somewhere else:       npm run backup -- "D:\Manna backups"
const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env"), quiet: true });
const supabase = require("../config/supabase");
const { isMissingTable } = require("../services/activity");

// Tables come after the ones they refer to, which is the order to restore in.
const TABLES = [
  "profiles",
  "categories",
  "incharges",
  "transactions",
  "activity_log",
  "trash",
  "budgets",
  "loans",
  "loan_payments",
];
// Added by the files in migrations, so an older database may not have them.
const NEWER_TABLES = ["activity_log", "trash", "budgets", "loans", "loan_payments"];
const PAGE_SIZE = 500;

const readTable = async (table) => {
  const rows = [];
  let total;

  do {
    const { data, count, error } = await supabase
      .from(table)
      .select("*", { count: "exact" })
      .order("id")
      .range(rows.length, rows.length + PAGE_SIZE - 1);

    if (NEWER_TABLES.includes(table) && isMissingTable(error)) return [];
    if (error) throw new Error(`Could not read ${table}: ${error.message}`);
    total = count;
    rows.push(...data);
    if (data.length === 0) break;
  } while (rows.length < total);

  if (rows.length !== total || new Set(rows.map((row) => row.id)).size !== total) {
    throw new Error(`${table} changed during the backup. Please run it again.`);
  }
  return rows;
};

const toCsv = (rows) => {
  if (rows.length === 0) return "";
  const columns = Object.keys(rows[0]);
  const cell = (value) => {
    const text =
      value === null ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);
    return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  };
  const lines = [columns, ...rows.map((row) => columns.map((name) => row[name]))];
  // The leading mark makes Excel read accents and the peso sign correctly.
  return "\uFEFF" + lines.map((line) => line.map(cell).join(",")).join("\r\n") + "\r\n";
};

const timestamp = () => {
  const now = new Date();
  const pad = (value) => String(value).padStart(2, "0");
  const date = [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())];
  const time = [pad(now.getHours()), pad(now.getMinutes()), pad(now.getSeconds())];
  return `${date.join("-")}_${time.join("")}`;
};

const main = async () => {
  const tables = {};
  for (const table of TABLES) tables[table] = await readTable(table);

  const parent = path.resolve(process.argv[2] || path.join(__dirname, "../../backups"));
  const folder = path.join(parent, `manna_${timestamp()}`);
  fs.mkdirSync(parent, { recursive: true });
  fs.mkdirSync(folder);

  for (const table of TABLES) {
    fs.writeFileSync(path.join(folder, `${table}.csv`), toCsv(tables[table]));
  }
  // Written last, so a folder with this file is a complete backup.
  fs.writeFileSync(
    path.join(folder, "manna.json"),
    JSON.stringify({ createdAt: new Date().toISOString(), tables }, null, 2),
  );

  for (const table of TABLES) console.log(`${table}: ${tables[table].length}`);
  console.log(`Backup saved to ${folder}`);
  console.log("Keep a copy off this computer, such as a USB drive or private cloud folder.");
};

main().catch((error) => {
  console.error(`Backup failed: ${error.message}`);
  process.exitCode = 1;
});
