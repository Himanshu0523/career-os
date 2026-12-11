import { CheckCircle2, ShieldAlert, Sparkles } from "lucide-react";

import ScoreBar from "../../../components/core/ScoreBar";
import StatusPill from "../../../components/core/StatusPill";
import Surface from "../../../components/core/Surface";


export default function SystemDesignVerdict({ result }) {
  const feedback = result.ai_feedback || {};

  return (
    <Surface>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-slate-900">Architecture Verdict</h2>
        <StatusPill tone={result.passed ? "emerald" : "amber"}>
          {result.overall_score}% • {result.passed ? "Passed" : "Needs Revision"}
        </StatusPill>
      </div>

      {result.tier_upgraded && (
        <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-semibold text-blue-800">
          <Sparkles className="h-4 w-4 shrink-0" />
          System Design upgraded to Tier 3 — Execution Verified
        </div>
      )}

      {result.overall_score === 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          AI grading is unavailable. Your submission was recorded, but add a
          GROQ_API_KEY to enable architectural review.
        </div>
      )}

      <div className="space-y-2.5">
        {Object.entries(result.rubric_scores || {}).map(([metric, score]) => (
          <ScoreBar key={metric} label={metric} value={score} />
        ))}
      </div>

      <p className="text-xs leading-relaxed text-slate-700">
        {feedback.architect_summary}
      </p>

      <div className="space-y-3 text-xs">
        <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/60 p-3.5">
          <p className="mb-1.5 flex items-center gap-1.5 font-bold text-emerald-800">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Strong Decisions
          </p>
          <ul className="list-disc space-y-1 pl-4 text-slate-700">
            {(feedback.strong_decisions || []).map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-amber-200/70 bg-amber-50/60 p-3.5">
          <p className="mb-1.5 flex items-center gap-1.5 font-bold text-amber-800">
            <ShieldAlert className="h-3.5 w-3.5" />
            Remaining SPOFs / Bottlenecks
          </p>
          <ul className="list-disc space-y-1 pl-4 text-slate-700">
            {(feedback.single_points_of_failure || []).map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      {result.reference_architecture && (
        <details className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700">
          <summary className="cursor-pointer font-semibold text-slate-800">
            Reference architecture
          </summary>
          <p className="mt-2 leading-relaxed">{result.reference_architecture}</p>
        </details>
      )}
    </Surface>
  );
}