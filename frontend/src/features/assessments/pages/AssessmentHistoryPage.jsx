
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAssessmentHistory } from "../../../services/assessmentService";

export default function AssessmentHistoryPage() {
  const navigate = useNavigate();

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadHistory() {
      try {
        const data = await getAssessmentHistory();
        if (active) setHistory(data);
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.detail || "Unable to load assessment history."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadHistory();

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-white">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Assessment History</h1>
            <p className="mt-2 text-slate-400">
              Track your previous skill assessment attempts.
            </p>
          </div>

          <button
            onClick={() => navigate("/assessments")}
            className="rounded-lg bg-indigo-600 px-5 py-3"
          >
            Browse assessments
          </button>
        </div>

        {loading && <p className="mt-8">Loading history...</p>}
        {error && <p className="mt-8 text-red-400">{error}</p>}

        {!loading && !error && history.length === 0 && (
          <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-8">
            <h2 className="text-xl font-semibold">No attempts yet</h2>
            <p className="mt-2 text-slate-400">
              Complete your first assessment to see your results here.
            </p>
          </div>
        )}

        <div className="mt-8 space-y-4">
          {history.map((item) => (
            <article
              key={item.attempt_id}
              className="flex flex-wrap items-center justify-between gap-5 rounded-xl border border-slate-800 bg-slate-900 p-6"
            >
              <div>
                <h2 className="text-lg font-semibold">
                  {item.assessment_title}
                </h2>

                <p className="mt-2 text-sm text-slate-400">
                  Status: {item.status}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  {item.submitted_at
                    ? new Date(item.submitted_at).toLocaleString()
                    : "Not submitted"}
                </p>
              </div>

              <div className="text-right">
                <p className="text-2xl font-bold text-indigo-400">
                  {item.percentage}%
                </p>
                <p className="text-sm text-slate-400">
                  {item.score} / {item.total_marks}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
