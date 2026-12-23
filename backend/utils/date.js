// Day 0 of the next month is the last day of this one (month is 1-12).
const getLastDayOfMonth = (year, month) =>
  new Date(Number(year), Number(month), 0).getDate();

const isValidDate = (date) =>
  /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date));

module.exports = { getLastDayOfMonth, isValidDate };
