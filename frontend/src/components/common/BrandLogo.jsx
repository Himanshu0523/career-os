import { Briefcase } from "lucide-react";
import { Link } from "react-router-dom";

export default function BrandLogo({ to = "/", size = "md" }) {
  const iconPadding = size === "sm" ? "p-1.5" : "p-2";
  const iconSize = size === "sm" ? 16 : 18;
  const textSize = size === "sm" ? "text-lg" : "text-xl";

  return (
    <Link to={to} className="inline-flex items-center gap-2.5">
      <span
        className={`inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 ${iconPadding} text-white shadow-md shadow-violet-500/25`}
      >
        <Briefcase size={iconSize} />
      </span>
      <span
        className={`${textSize} font-bold tracking-tight text-slate-900 dark:text-white`}
      >
        Career<span className="text-violet-600 dark:text-violet-400">OS</span>
      </span>
    </Link>
  );
}
