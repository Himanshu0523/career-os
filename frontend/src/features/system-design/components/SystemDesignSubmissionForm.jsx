export default function SystemDesignSubmissionForm({
  mermaid,
  notes,
  submitting,
  error,
  onNotesChange,
  onSubmit,
}) {
  const canSubmit =
    mermaid.trim().length >= 25 &&
    notes.trim().length >= 50 &&
    !submitting;

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200/70 bg-white/85 p-6 shadow-sm backdrop-blur-md">
      <h2 className="text-base font-bold text-slate-900">
        Capacity, Bottlenecks &amp; Failover Spec
      </h2>
      <p className="text-xs leading-relaxed text-slate-500">
        Explain your partitioning strategy, caching invalidation, queue
        backpressure, and how the system survives a primary DB or region
        failure.
      </p>

      <textarea
        rows={14}
        value={notes}
        onChange={(event) => onNotesChange(event.target.value)}
        placeholder="1. Data model & sharding key...&#10;2. Caching & rate limiting...&#10;3. Async fanout & dead-letter queues...&#10;4. Failover & multi-AZ replication..."
        className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-xs leading-relaxed text-slate-800 focus:border-violet-500 focus:outline-none"
      />

      {error && (
        <p className="rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700">
          {error}
        </p>
      )}

      <button
        type="button"
        disabled={!canSubmit}
        onClick={onSubmit}
        className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 py-3 text-sm font-semibold text-white shadow-sm disabled:opacity-50"
      >
        {submitting ? "Auditing Architecture..." : "Submit for Principal Review →"}
      </button>
    </div>
  );
}