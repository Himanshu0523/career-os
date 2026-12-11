export default function PublicProfileToggle({ isPublic, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
        isPublic
          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          isPublic ? "bg-emerald-500" : "bg-slate-400"
        }`}
      />
      {isPublic ? "Public profile" : "Private profile"}
    </button>
  );
}