export default function ScaleTargetGrid({ targets = {} }) {
  const entries = Object.entries(targets);

  if (entries.length === 0) return null;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {entries.map(([key, value]) => (
        <div
          key={key}
          className="rounded-2xl border border-slate-200/70 bg-white/85 px-4 py-3 shadow-sm backdrop-blur-md"
        >
          <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
            {key.replace(/_/g, " ")}
          </p>
          <p className="mt-0.5 text-sm font-bold text-slate-900">{value}</p>
        </div>
      ))}
    </div>
  );
}