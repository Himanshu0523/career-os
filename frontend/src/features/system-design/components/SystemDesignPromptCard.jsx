import { ArrowRight, Cpu } from "lucide-react";

import StatusPill from "../../../components/core/StatusPill";
import { DIFFICULTY_TONES } from "../constants";


export default function SystemDesignPromptCard({ prompt, onOpen }) {
  return (
    <article className="group flex flex-col rounded-2xl border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl hover:shadow-violet-100/70">
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-violet-100 bg-gradient-to-br from-violet-50 to-indigo-50 text-violet-600">
          <Cpu size={24} />
        </div>
        <StatusPill tone={DIFFICULTY_TONES[prompt.difficulty] || "slate"}>
          {prompt.difficulty}
        </StatusPill>
      </div>

      <h2 className="mt-5 text-lg font-bold leading-snug text-gray-900">
        {prompt.title}
      </h2>

      <p className="mt-3 flex-grow text-sm leading-6 text-gray-600">
        {Object.keys(prompt.scale_targets || {}).length} scale targets ·{" "}
        {(prompt.must_cover_components || []).length} must-cover components
      </p>

      <button
        type="button"
        onClick={() => onOpen(prompt.id)}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-100 transition hover:brightness-110"
      >
        Open Studio
        <ArrowRight size={17} />
      </button>
    </article>
  );
}