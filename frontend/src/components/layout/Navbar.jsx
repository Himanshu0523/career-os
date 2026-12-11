import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Bell,
  BriefcaseBusiness,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Search,
  Settings,
  Target,
  TrendingUp,
  X,
} from "lucide-react";

import BrandLogo from "../common/BrandLogo";
import ThemeToggle from "../common/ThemeToggle";
import { useAuth } from "../../context/useAuth";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/careers", label: "Careers", icon: BriefcaseBusiness },
  { to: "/assessments", label: "Assessments", icon: Target },
  { to: "/skill-gaps", label: "Skill Gaps", icon: TrendingUp },
  { to: "/roadmaps", label: "Roadmaps", icon: Map },
];

const EXTRA_ITEMS = [
  { to: "/projects/saved", label: "Saved Projects" },
  { to: "/settings", label: "Settings", icon: Settings },
];

function getInitials(name) {
  return (
    name
      ?.split(" ")
      .map((part) => part[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "L"
  );
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const firstName = user?.full_name?.split(" ")[0] || "Learner";
  const initials = getInitials(user?.full_name);
  const closeMenu = () => setMenuOpen(false);

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  const renderItem = (item, mobile = false) => {
    const Icon = item.icon;

    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.to === "/dashboard"}
        onClick={closeMenu}
        className={({ isActive }) => {
          const active = !mobile && isActive;
          return `flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition ${
            mobile
              ? "justify-center"
              : active
                ? "bg-violet-50 text-violet-700"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          }`;
        }}
      >
        {Icon && <Icon size={16} />}
        {item.label}
      </NavLink>
    );
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        <div className="flex min-w-0 items-center gap-4 sm:gap-8">
          <BrandLogo to="/dashboard" />

          <nav className="hidden items-center gap-1 xl:flex">
            {NAV_ITEMS.map((item) => renderItem(item))}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            aria-label="Go to assessments"
            onClick={() => navigate("/assessments")}
            className="rounded-xl p-2.5 text-slate-500 transition hover:bg-violet-50 hover:text-violet-700"
          >
            <Search size={19} />
          </button>

          <button
            type="button"
            aria-label="Open assessment history"
            onClick={() => navigate("/assessments/history")}
            className="relative rounded-xl p-2.5 text-slate-500 transition hover:bg-violet-50 hover:text-violet-700"
          >
            <Bell size={19} />
          </button>

          <ThemeToggle />

          <Link
            to="/settings"
            className="hidden items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-3 shadow-sm transition hover:border-slate-300 hover:shadow-md sm:flex"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-[11px] font-bold text-white">
              {initials}
            </span>
            <span className="max-w-[140px] truncate text-[13px] font-semibold text-slate-700">
              {user?.full_name || firstName}
            </span>
          </Link>

          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className="rounded-xl border border-slate-200 p-2 text-slate-700 transition hover:bg-slate-100 xl:hidden"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-slate-200/80 bg-white/95 px-4 pb-5 pt-3 backdrop-blur-xl xl:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => renderItem(item, true))}
            {EXTRA_ITEMS.map((item) => renderItem(item, true))}
          </nav>

          <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-xs font-bold text-white">
                {initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-800">
                  {user?.full_name || firstName}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {user?.email || ""}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
            >
              <LogOut size={15} />
              Logout
            </button>
          </div>
        </div>
      )}
    </header>
  );
}