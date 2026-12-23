const PATHS = {
  dashboard: "M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z",
  transactions: "M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4",
  reports: "M4 20h16M7 16v-5M12 16V5M17 16V9",
  categories: "M4 4h7l9 9-7 7-9-9zM8 8h.01",
  incharges:
    "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6M18 14.5a6.5 6.5 0 0 1 3.5 5.5",
  budgets: "M12 3a9 9 0 1 0 9 9h-9zM16 3.5A8.5 8.5 0 0 1 20.5 8H16z",
  key: "M8 15a4 4 0 1 0 0-8 4 4 0 0 0 0 8M12 11h9v4M17 11v3",
  more: "M4 7h16M4 12h16M4 17h16",
  accounts:
    "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4.5 20.5a7.5 7.5 0 0 1 15 0",
  activity: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3.5 2",
  heart:
    "M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.2 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z",
  bolt: "M13 3L5 14h6l-1 7 8-11h-6z",
  home: "M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-5h4v5",
  restore: "M4 9h10a5.5 5.5 0 0 1 0 11H8M8 5L4 9l4 4",
  loans:
    "M3 7h18v10H3zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5M6.5 12h.01M17.5 12h.01",
  calculator:
    "M6 3h12v18H6zM9 6.5h6v3H9zM9 13.5h.01M12 13.5h.01M15 13.5h.01M9 17.5h.01M12 17.5h.01M15 17.5h.01",
  check: "M5 12.5l4.5 4.5L19 7.5",
  plus: "M12 5v14M5 12h14",
  edit: "M4 20h4L19 9l-4-4L4 16zM13 7l4 4",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5",
  close: "M6 6l12 12M18 6L6 18",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M20 20l-4-4",
  left: "M14 6l-6 6 6 6",
  right: "M10 6l6 6-6 6",
  download: "M12 4v11M7 11l5 5 5-5M5 20h14",
  moon: "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z",
  sun: "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4",
  signout: "M10 4H5v16h5M14 8l4 4-4 4M18 12H9",
  wheat:
    "M12 21V8M12 8c-2-1.5-2-4 0-6 2 2 2 4.5 0 6M12 14c-3 0-5-1.5-5-4.5 3 0 5 1.5 5 4.5M12 14c3 0 5-1.5 5-4.5-3 0-5 1.5-5 4.5M12 19c-3 0-5-1.5-5-4.5 3 0 5 1.5 5 4.5M12 19c3 0 5-1.5 5-4.5-3 0-5 1.5-5 4.5",
};

function Icon({ name, size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

export default Icon;
