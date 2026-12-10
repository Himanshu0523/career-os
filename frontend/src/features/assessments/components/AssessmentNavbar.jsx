
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Bell,
  BriefcaseBusiness,
  LayoutDashboard,
  Map,
  Menu,
  Search,
  Target,
  TrendingUp,
  X,
  LogOut,
} from "lucide-react";

import BrandLogo from "../../../components/common/BrandLogo";
import { useAuth } from "../../../context/useAuth";

const navItems = [
  { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { label: "Careers", to: "/careers", icon: BriefcaseBusiness },
  { label: "Assessments", to: "/assessments", icon: Target },
  { label: "Skill Gaps", to: "/skill-gaps", icon: TrendingUp },
  { label: "Roadmaps", to: "/roadmaps", icon: Map },
];

export default function AssessmentNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const firstName = user?.full_name?.split(" ")[0] || "Learner";
  const initials = user?.full_name
    ?.split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || "L";

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  const navigation = (
    <nav className="flex flex-col gap-1 lg:flex-row lg:items-center lg:gap-1">
      {navItems.map((item) => {
        const Icon = item.icon;

        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/assessments"}
            onClick={() => setMenuOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? "bg-violet-100 text-violet-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`
            }
          >
            <Icon size={16} />
            {item.label}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <header className="relative z-40 mx-auto w-full max-w-[1440px] px-4 pt-4 sm:px-6 lg:px-10">
      <div className="rounded-2xl border border-white/80 bg-white/80 px-4 py-3 shadow-[0_8px_35px_rgba(79,70,229,0.07)] backdrop-blur-2xl sm:px-5">
        <div className="flex min-h-11 items-center justify-between gap-4">
          <BrandLogo to="/dashboard" size="sm" />

          <div className="hidden flex-1 justify-center lg:flex">
            {navigation}
          </div>

          <div className="hidden items-center gap-3 sm:flex">
            <button
              type="button"
              aria-label="Search assessments"
              onClick={() => navigate("/assessments")}
              className="rounded-xl p-2.5 text-slate-500 transition hover:bg-violet-50 hover:text-violet-700"
            >
              <Search size={19} />
            </button>

            <button
              type="button"
              aria-label="Assessment history"
              onClick={() => navigate("/assessments/history")}
              className="relative rounded-xl p-2.5 text-slate-500 transition hover:bg-violet-50 hover:text-violet-700"
            >
              <Bell size={19} />
            </button>

            <div
              title={user?.full_name || "Learner"}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-xs font-bold text-white shadow-md shadow-violet-500/20"
            >
              {initials}
            </div>
          </div>

          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((previous) => !previous)}
            className="rounded-xl border border-slate-200 p-2 text-slate-700 transition hover:bg-slate-100 lg:hidden"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {menuOpen && (
          <div className="mt-4 border-t border-slate-100 pt-4 lg:hidden">
            {navigation}

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-700">
                  {initials}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-800">
                    {firstName}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {user?.email || ""}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
              >
                <LogOut size={15} />
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
