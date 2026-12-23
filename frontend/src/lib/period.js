import { currentYear } from "./format";

// "This week" is a choice in the month list. It has no year of its own.
export const THIS_WEEK = "week";

const toDateText = (date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

export const today = () => toDateText(new Date());

// Sunday to Saturday.
export const thisWeek = () => {
  const now = new Date();
  const dayOfWeek = (offset) =>
    toDateText(
      new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() - now.getDay() + offset,
      ),
    );
  return { from: dayOfWeek(0), to: dayOfWeek(6) };
};

// 0 is this month, -1 is last month.
const monthPeriod = (offset) => {
  const now = new Date();
  const [year, month] = toDateText(
    new Date(now.getFullYear(), now.getMonth() + offset, 1),
  ).split("-");
  return { month, year };
};

export const quickPeriods = () => [
  { label: "This week", period: { month: THIS_WEEK, year: "" } },
  { label: "This month", period: monthPeriod(0) },
  { label: "Last month", period: monthPeriod(-1) },
  { label: "This year", period: { month: "", year: currentYear() } },
];

export const isFullYear = (year) => /^\d{4}$/.test(year);
