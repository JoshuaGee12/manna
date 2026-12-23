export const MONTHS = [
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

export const shortMonth = (month) => MONTHS[month - 1]?.slice(0, 3) ?? "";

export const MONTH_OPTIONS = MONTHS.map((label, index) => ({
  value: String(index + 1).padStart(2, "0"),
  label,
}));

export const currentYear = () => String(new Date().getFullYear());

export const currentMonth = () =>
  String(new Date().getMonth() + 1).padStart(2, "0");

const amountFormat = new Intl.NumberFormat("en-PH", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatPeso = (value) => {
  const amount = Number(value);
  return `${amount < 0 ? "-" : ""}₱${amountFormat.format(Math.abs(amount))}`;
};

export const formatPesoCompact = (value) =>
  Math.abs(value) >= 1000 ? `₱${value / 1000}K` : `₱${value}`;

const dateTimeFormat = new Intl.DateTimeFormat("en-PH", {
  dateStyle: "medium",
  timeStyle: "short",
});

export const formatDateTime = (value) => dateTimeFormat.format(new Date(value));

// Accepts a Date or "2026-12-05". Shows "Sunday, December 20", and the year too
// when it is not this one.
export const formatDay = (value) => {
  const day =
    value instanceof Date
      ? value
      : new Date(`${String(value).slice(0, 10)}T00:00:00`);
  return day.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    ...(String(day.getFullYear()) !== currentYear() && { year: "numeric" }),
  });
};

// "2026-12-05" -> "Dec 5, 2026", without a timezone shift.
export const formatDate = (value) => {
  const [year, month, day] = String(value).slice(0, 10).split("-");
  return `${shortMonth(Number(month))} ${Number(day)}, ${year}`;
};
