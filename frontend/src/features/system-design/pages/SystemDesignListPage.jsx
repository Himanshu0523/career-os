import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { RefreshCw, Sparkles } from "lucide-react";

import PageHeader from "../../../components/core/PageHeader";
import StatePanel from "../../../components/core/StatePanel";
import SystemDesignPromptCard from "../components/SystemDesignPromptCard";
import { getSystemDesignPrompts } from "../api/systemDesignApi";


export default function SystemDesignListPage() {
  const navigate = useNavigate();
  const [prompts, setPrompts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      setPrompts(await getSystemDesignPrompts());
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to load system design prompts."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Initial data fetch; loading/error are seeded by useState.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  return (
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-purple-100 via-slate-50 to-blue-100 pb-16">
      <div className="mx-auto max-w-7xl px-5 pt-10 sm:px-8">
        <PageHeader
          backTo="/assessments"
          backLabel="← Assessments"
          eyebrow={
            <>
              <Sparkles size={14} />
              Tier 3 execution proof
            </>
          }
          title="System Design Studio"
          description="Sketch the topology, document capacity and failure-mode trade-offs, and receive a principal architect review. Passing unlocks System Design at Tier 3."
          actions={
            <button
              type="button"
              onClick={load}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white/80 px-5 py-3 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-white hover:shadow-md"
            >
              <RefreshCw size={17} />
              Refresh
            </button>
          }
        />

        <section className="mt-9">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Choose a prompt</h2>
              <p className="mt-1 text-sm text-gray-500">
                {loading
                  ? "Loading prompts..."
                  : `${prompts.length} prompt${prompts.length !== 1 ? "s" : ""} available`}
              </p>
            </div>
          </div>

          {loading ? (
            <StatePanel
              state="loading"
              title="Loading prompts..."
              description="Fetching the latest system design scenarios."
            />
          ) : error ? (
            <StatePanel
              state="error"
              title="Could not load prompts"
              description={error}
              action={
                <button
                  type="button"
                  onClick={load}
                  className="rounded-lg bg-violet-600 px-5 py-2 text-sm font-semibold text-white hover:bg-violet-700"
                >
                  Retry
                </button>
              }
            />
          ) : prompts.length === 0 ? (
            <StatePanel
              title="No prompts yet"
              description="Run the system design seed data, then refresh this page."
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {prompts.map((prompt) => (
                <SystemDesignPromptCard
                  key={prompt.id}
                  prompt={prompt}
                  onOpen={(promptId) =>
                    navigate(`/assessments/system-design/${promptId}`)
                  }
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}