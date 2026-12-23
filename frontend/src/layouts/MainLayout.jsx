import { NavLink } from "react-router-dom";
import Brand from "../components/Brand";
import Icon from "../components/Icon";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: "dashboard" },
  { to: "/transactions", label: "Transactions", icon: "transactions" },
  { to: "/reports", label: "Reports", icon: "reports" },
  { to: "/categories", label: "Categories", icon: "categories" },
  { to: "/incharges", label: "Incharges", icon: "incharges" },
];

const ADMIN_NAV = [
  { to: "/accounts", label: "Accounts", icon: "accounts" },
  { to: "/activity", label: "Activity", icon: "activity" },
];

function MainLayout({
  theme,
  onToggleTheme,
  email,
  name,
  isAdmin,
  onSignOut,
  children,
}) {
  const adminNav = isAdmin ? ADMIN_NAV : [];
  const themeLabel = theme === "dark" ? "Light mode" : "Dark mode";
  const themeIcon = theme === "dark" ? "sun" : "moon";

  return (
    <div className="min-h-screen lg:flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 bg-surface border-r border-line">
        <div className="sticky top-0 h-screen flex flex-col px-4 py-6">
          <div className="px-2 mb-8">
            <Brand />
          </div>
          <nav aria-label="Main" className="space-y-1">
            {[...NAV, ...adminNav].map(({ to, label, icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-[10px] px-3 h-10 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-brand-soft text-brand-ink"
                      : "text-ink-soft hover:bg-subtle hover:text-ink"
                  }`
                }
              >
                <Icon name={icon} />
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-auto" />
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex items-center gap-3 rounded-[10px] px-3 h-10 text-sm font-medium text-ink-soft transition-colors hover:bg-subtle hover:text-ink"
          >
            <Icon name={themeIcon} />
            {themeLabel}
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="flex items-center gap-3 rounded-[10px] px-3 h-10 text-sm font-medium text-ink-soft transition-colors hover:bg-subtle hover:text-ink"
          >
            <Icon name="signout" />
            Sign out
          </button>
          <div className="mt-3 border-t border-line px-3 pt-3 text-[13px] text-ink-soft">
            {name !== email && (
              <p className="truncate font-medium text-ink">{name}</p>
            )}
            <p className="truncate" title={email}>
              {email}
            </p>
          </div>
        </div>
      </aside>

      {/* Phone and tablet header */}
      <div className="lg:hidden flex items-center justify-between bg-surface border-b border-line px-4 py-3">
        <Brand />
        <div className="flex gap-1">
          {adminNav.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `icon-btn ${isActive ? "bg-brand-soft text-brand-ink" : ""}`
              }
              aria-label={label}
              title={label}
            >
              <Icon name={icon} size={20} />
            </NavLink>
          ))}
          <button
            type="button"
            onClick={onToggleTheme}
            className="icon-btn"
            aria-label={themeLabel}
            title={themeLabel}
          >
            <Icon name={themeIcon} size={20} />
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="icon-btn"
            aria-label="Sign out"
            title="Sign out"
          >
            <Icon name="signout" size={20} />
          </button>
        </div>
      </div>

      <main className="flex-1 min-w-0 px-4 py-6 pb-24 sm:px-6 lg:px-10 lg:py-8">
        <div className="max-w-6xl mx-auto">{children}</div>
      </main>

      {/* Phone and tablet navigation */}
      <nav
        aria-label="Main"
        className="lg:hidden fixed inset-x-0 bottom-0 z-10 grid grid-cols-5 bg-surface border-t border-line"
      >
        {NAV.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium ${
                isActive ? "text-brand-ink" : "text-ink-soft"
              }`
            }
          >
            <Icon name={icon} size={20} />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

export default MainLayout;
