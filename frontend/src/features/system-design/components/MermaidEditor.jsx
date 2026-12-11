import { RotateCcw } from "lucide-react";


export default function MermaidEditor({ value, onChange, onReset }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-950 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5 text-xs text-slate-400">
        <span className="font-mono text-slate-200">
          architecture.mmd (Mermaid Topology)
        </span>
        <button
          type="button"
          onClick={onReset}
          className="text-[11px] font-semibold text-violet-400 hover:underline"
        >
          <span className="inline-flex items-center gap-1">
            <RotateCcw size={12} />
            Reset Template
          </span>
        </button>
      </div>

      <textarea
        rows={12}
        spellCheck={false}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full resize-none bg-slate-950 p-4 font-mono text-xs leading-6 text-emerald-300 focus:outline-none"
      />
    </div>
  );
}