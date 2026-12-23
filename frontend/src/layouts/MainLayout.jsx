import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import Brand from "../components/Brand";
import ChangePassword from "../components/ChangePassword";
import Icon from "../components/Icon";
import { Modal } from "../components/ui";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: "dashboard" },
  { to: "/transactions", label: "Transactions", icon: "transactions" },
  { to: "/reports", label: "Reports", icon: "reports" },
  { to: "/budgets", label: "Budgets", icon: "budgets" },
  { to: "/loans", label: "Member loans", icon: "loans" },
  { to: "/categories", label: "Categories", icon: "categories" },
  { to: "/incharges", label: "Incharges", icon: "incharges" },
];

const ADMIN_NAV = [
  { to: "/accounts", label: "Accounts", icon: "accounts" },
  { to: "/activity", label: "Activity", icon: "activity" },
];

const VERSION = import.meta.env.VITE_APP_VERSION;

// Phones have room for this many links. The rest go in the More menu.
const PHONE_LINKS = 4;

const itemClass =
  "flex items-center gap-3 rounded-[10px] px-3 h-10 text-sm font-medium transition-colors";
const idleClass = "text-ink-soft hover:bg-subtle hover:text-ink";
const linkClass = ({ isActive }) =>
  `${itemClass} ${isActive ? "bg-brand-soft text-brand-ink" : idleClass}`;

const tabClass = (isActive) =>
  `flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium ${
    isActive ? "text-brand-ink" : "text-ink-soft"
  }`;

function MainLayout({
  theme,
  onToggleTheme,
  email,
  name,
  isAdmin,
  onSignOut,
  children,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const { pathname } = useLocation();

  const nav = isAdmin ? [...NAV, ...ADMIN_NAV] : NAV;
  const phoneNav = nav.slice(0, PHONE_LINKS);
  const menuNav = nav.slice(PHONE_LINKS);

  const openPassword = () => {
    setMenuOpen(false);
    setPasswordOpen(true);
  };
  const themeLabel = theme === "dark" ? "Light mode" : "Dark mode";
  const themeIcon = theme === "dark" ? "sun" : "moon";

  return (
    <div className="min-h-screen lg:flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 bg-surface border-r border-line">
        <div className="sticky top-0 h-screen overflow-y-auto flex flex-col px-4 py-6">
          <div className="px-2 mb-8">
            <Brand />
          </div>
          <nav aria-label="Main" className="space-y-1">
            {nav.map(({ to, label, icon }) => (
              <NavLink
                key={to}
                to={to}
                className={linkClass}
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
            className={`${itemClass} shrink-0 ${idleClass}`}
          >
            <Icon name={themeIcon} />
            {themeLabel}
          </button>
          <button
            type="button"
            onClick={openPassword}
            className={`${itemClass} shrink-0 ${idleClass}`}
          >
            <Icon name="key" />
            Change password
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className={`${itemClass} shrink-0 ${idleClass}`}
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
            <p className="mt-1 text-xs">{VERSION}</p>
          </div>
        </div>
      </aside>

      {/* Phone and tablet header */}
      <div className="lg:hidden flex items-center justify-between bg-surface border-b border-line px-4 py-3">
        <Brand />
        <button
          type="button"
          onClick={onToggleTheme}
          className="icon-btn"
          aria-label={themeLabel}
          title={themeLabel}
        >
          <Icon name={themeIcon} size={20} />
        </button>
      </div>

      <main className="flex-1 min-w-0 px-4 py-6 pb-24 sm:px-6 lg:px-10 lg:py-8">
        <div className="max-w-6xl mx-auto">{children}</div>
      </main>

      {/* Phone and tablet navigation */}
      <nav
        aria-label="Main"
        className="lg:hidden fixed inset-x-0 bottom-0 z-10 grid grid-cols-5 bg-surface border-t border-line"
      >
        {phoneNav.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => tabClass(isActive)}
          >
            <Icon name={icon} size={20} />
            {label}
          </NavLink>
        ))}
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className={tabClass(menuNav.some(({ to }) => to === pathname))}
        >
          <Icon name="more" size={20} />
          More
        </button>
      </nav>

      <Modal
        open={menuOpen}
        title="More"
        onClose={() => setMenuOpen(false)}
        width="360px"
      >
        <nav aria-label="More" className="-mx-3 space-y-1">
          {menuNav.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMenuOpen(false)}
              className={linkClass}
            >
              <Icon name={icon} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="-mx-3 mt-3 border-t border-line pt-3">
          <button
            type="button"
            onClick={openPassword}
            className={`${itemClass} w-full ${idleClass}`}
          >
            <Icon name="key" />
            Change password
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className={`${itemClass} w-full ${idleClass}`}
          >
            <Icon name="signout" />
            Sign out
          </button>
          <p className="mt-2 px-3 text-[13px] text-ink-soft truncate">
            {email}
          </p>
          <p className="mt-1 px-3 text-xs text-ink-soft">{VERSION}</p>
        </div>
      </Modal>

      <ChangePassword
        open={passwordOpen}
        onClose={() => setPasswordOpen(false)}
      />
    </div>
  );
}

export default MainLayout;
