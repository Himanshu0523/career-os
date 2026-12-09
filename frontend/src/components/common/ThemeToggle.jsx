import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../context/useTheme";

export default function ThemeToggle({ className = "" }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/80 px-3 py-2 text-xs font-semibold text-slate-700 shadow-xs backdrop-blur-xl transition hover:border-violet-300 hover:text-violet-700 dark:border-white/15 dark:bg-white/10 dark:text-slate-200 dark:hover:border-violet-400/50 dark:hover:bg-white/15 dark:hover:text-white ${className}`}
    >
      {isDark ? (
        <>
          <Sun size={15} className="text-amber-400" />
          <span className="hidden sm:inline">Light</span>
        </>
      ) : (
        <>
          <Moon size={15} className="text-violet-600" />
          <span className="hidden sm:inline">Dark</span>
        </>
      )}
    </button>
  );
}

