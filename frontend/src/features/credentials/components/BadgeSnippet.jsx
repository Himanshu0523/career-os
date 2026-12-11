import { useState } from "react";

import CopyButton from "../../../components/core/CopyButton";


export default function BadgeSnippet({ src, markdown }) {
  const [error, setError] = useState("");

  return (
    <div className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50 p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-slate-700">
          Live GitHub README badge
        </span>
        <CopyButton text={markdown} label="Copy Markdown" copiedLabel="Copied" />
      </div>

      <img
        src={src}
        alt="CareerOS Verified Badge"
        className="h-7 rounded-md border border-white/70 bg-white px-1"
        onError={() => setError("Badge preview could not be loaded.")}
      />

      {error && (
        <p className="text-xs font-medium text-rose-600">{error}</p>
      )}

      <pre className="overflow-x-auto rounded-lg bg-slate-900 p-2.5 font-mono text-[11px] leading-relaxed text-slate-200">
        {markdown || "Add a public username to enable your badge."}
      </pre>
    </div>
  );
}