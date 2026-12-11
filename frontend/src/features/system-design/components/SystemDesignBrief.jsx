import { Cpu } from "lucide-react";

import Surface from "../../../components/core/Surface";


export default function SystemDesignBrief({ prompt }) {
  return (
    <Surface>
      <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
        <Cpu className="h-4 w-4 text-violet-600" />
        Functional &amp; Non-Functional Requirements
      </h2>

      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
        {prompt.requirements || "No requirements provided for this prompt."}
      </p>

      {prompt.must_cover_components?.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {prompt.must_cover_components.map((component) => (
            <span
              key={component}
              className="rounded-md border border-violet-100 bg-violet-50 px-2 py-1 text-[11px] font-medium text-violet-800"
            >
              {component}
            </span>
          ))}
        </div>
      )}
    </Surface>
  );
}