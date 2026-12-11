import { AlertCircle, Inbox, Loader2 } from "lucide-react";


const ICONS = {
  loading: Loader2,
  error: AlertCircle,
  empty: Inbox,
};

export default function StatePanel({
  state = "empty",
  title,
  description,
  action,
  className = "",
}) {
  const Icon = ICONS[state] ?? ICONS.empty;

  return (
    <div
      className={`rounded-2xl border p-8 text-center ${
        state === "error"
          ? "border-red-200 bg-white/80"
          : state === "loading"
            ? "border-white/80 bg-white/70 text-slate-600"
            : "border-dashed border-slate-300 bg-white/70"
      } ${className}`}
    >
      <Icon
        className={`mx-auto mb-3 ${
          state === "loading"
            ? "animate-spin text-violet-600"
            : state === "error"
              ? "text-red-500"
              : "text-slate-400"
        }`}
        size={state === "loading" ? 26 : 30}
      />
      <h3 className="font-semibold text-slate-900">{title}</h3>
      {description && (
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}