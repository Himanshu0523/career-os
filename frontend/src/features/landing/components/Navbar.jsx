
import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, ArrowUpRight } from "lucide-react";

const navigation = [
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Architecture", href: "#architecture" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 px-4 pt-4 sm:px-6">
      <nav className="relative mx-auto flex max-w-7xl items-center justify-between rounded-2xl border border-white/60 bg-white/65 px-5 py-3 shadow-[0_8px_35px_rgba(90,80,150,0.12)] backdrop-blur-2xl sm:px-7">

        {/* Logo */}
        <Link
          to="/"
          onClick={closeMenu}
          className="text-xl font-extrabold tracking-tight text-slate-800"
        >
          Career<span className="text-violet-600">OS</span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-7 lg:flex">
          {navigation.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="flex items-center gap-1 text-sm font-medium text-slate-700 transition hover:text-violet-700"
            >
              {item.label}
            </a>
          ))}
        </div>

        {/* Desktop CTA */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/login"
            className="px-4 py-2 text-sm font-semibold text-slate-700 transition hover:text-violet-700"
          >
            Sign In
          </Link>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/70 px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:-translate-y-0.5 hover:bg-white"
          >
            Start Assessment
            <ArrowUpRight size={16} />
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          className="rounded-xl border border-white/70 bg-white/70 p-2 text-slate-800 lg:hidden"
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>

        {/* Mobile navigation */}
        {menuOpen && (
          <div className="absolute left-0 right-0 top-[calc(100%+10px)] rounded-2xl border border-white/70 bg-white/90 p-5 shadow-xl backdrop-blur-2xl lg:hidden">
            <div className="flex flex-col gap-4">
              {navigation.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={closeMenu}
                  className="text-sm font-medium text-slate-700 transition hover:text-violet-700"
                >
                  {item.label}
                </a>
              ))}

              <Link
                to="/login"
                onClick={closeMenu}
                className="mt-1 flex items-center justify-center rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-violet-300"
              >
                Sign In
              </Link>

              <Link
                to="/register"
                onClick={closeMenu}
                className="flex items-center justify-center gap-2 rounded-full bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
              >
                Start Assessment
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
