import { STARTER_MERMAID } from "../constants";
import useSystemDesignSubmission from "../hooks/useSystemDesignSubmission";

import MermaidEditor from "./MermaidEditor";
import ScaleTargetGrid from "./ScaleTargetGrid";
import SystemDesignBrief from "./SystemDesignBrief";
import SystemDesignSubmissionForm from "./SystemDesignSubmissionForm";
import SystemDesignVerdict from "./SystemDesignVerdict";


export default function SystemDesignStudio({ prompt }) {
  const {
    mermaid,
    setMermaid,
    notes,
    setNotes,
    result,
    submitting,
    error,
    submit,
    reset,
  } = useSystemDesignSubmission(prompt.id, STARTER_MERMAID);

  return (
    <div className="space-y-6">
      <ScaleTargetGrid targets={prompt.scale_targets} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <SystemDesignBrief prompt={prompt} />
          <MermaidEditor
            value={mermaid}
            onChange={setMermaid}
            onReset={reset}
          />
        </div>

        <div className="lg:col-span-5">
          {result ? (
            <SystemDesignVerdict result={result} />
          ) : (
            <SystemDesignSubmissionForm
              mermaid={mermaid}
              notes={notes}
              submitting={submitting}
              error={error}
              onNotesChange={setNotes}
              onSubmit={submit}
            />
          )}
        </div>
      </div>
    </div>
  );
}