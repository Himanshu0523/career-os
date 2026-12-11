const BAR_TONES = {
  violet: "from-violet-600 to-blue-600",
  emerald: "from-emerald-500 to-teal-500",
  amber: "from-amber-500 to-orange-500",
  blue: "from-blue-600 to-indigo-600",
};

export default function ScoreBar({
  label,
  value,
  tone = "violet",
  className = "",
}) {
  const safeValue = Math.max(0, Math.min(100, Number(value) || 0));

  return (
    <div className={`space-y-1 ${className}`}>
      <div className="flex justify-between text-xs font-semibold text-slate-700">
        <span className="capitalize">{label.replace(/_/g, " ")}</span>
        <span>{safeValue}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${
            BAR_TONES[tone] ?? BAR_TONES.violet
          }`}
          style={{ width: `${safeValue}%` }}
        />
      </div>
    </div>
  );
}