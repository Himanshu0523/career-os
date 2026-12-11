import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Cpu, RotateCcw } from "lucide-react";

import PageHeader from "../../../components/core/PageHeader";
import StatePanel from "../../../components/core/StatePanel";
import SystemDesignStudio from "../components/SystemDesignStudio";
import useSystemDesignPrompt from "../hooks/useSystemDesignPrompt";


export default function SystemDesignPage() {
  const { promptId } = useParams();
  const { prompt, loading, error, reload } = useSystemDesignPrompt(promptId);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-purple-50 via-white to-blue-50 p-6">
        <StatePanel
          state="loading"
          title="Loading studio..."
          description="Fetching the system design prompt."
        />
      </main>
    );
  }

  if (error || !prompt) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-purple-50 via-white to-blue-50 p-6">
        <div className="w-full max-w-lg">
          <StatePanel
            state="error"
            title="Prompt unavailable"
            description={error}
            action={
              <Link
                to="/system-design"
                className="inline-flex rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
              >
                Back to prompts
              </Link>
            }
          />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 p-6 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <PageHeader
          backTo="/system-design"
          backLabel={
            <>
              <ArrowLeft size={14} />
              All prompts
            </>
          }
          eyebrow={
            <>
              <Cpu size={14} />
              {prompt.skill_name} • Principal architect review
            </>
          }
          title={prompt.title}
          description={`${prompt.difficulty} • Unlocks Tier 3 — Execution Verified`}
          actions={
            <button
              type="button"
              onClick={reload}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-white"
            >
              <RotateCcw size={15} />
              Refresh
            </button>
          }
        />

        <SystemDesignStudio prompt={prompt} />
      </div>
    </main>
  );
}