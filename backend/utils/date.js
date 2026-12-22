// Day 0 of the next month is the last day of this one (month is 1-12).
const getLastDayOfMonth = (year, month) =>
  new Date(Number(year), Number(month), 0).getDate();

module.exports = { getLastDayOfMonth };
