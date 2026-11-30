import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAssessments } from "../../../services/assessmentService";

export default function AssessmentListPage() {
  const navigate = useNavigate();
  const [assessments, setAssessments] = useState([]);
  const [difficulty, setDifficulty] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const data = await getAssessments({
          difficulty: difficulty || undefined,
        });

        if (active) setAssessments(data);
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.detail || "Unable to load assessments."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [difficulty]);

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-bold">Skill Assessments</h1>
        <p className="mt-2 text-slate-400">
          Evaluate your knowledge and discover your strengths.
        </p>

        <button
          onClick={() => navigate("/assessments/history")}
          className="mt-5 rounded-lg border border-slate-700 px-5 py-3 hover:bg-slate-800"
        >
          View assessment history
        </button>

        <div className="my-8">
          <label htmlFor="difficulty" className="mb-2 block text-sm">
            Filter by difficulty
          </label>

          <select
            id="difficulty"
            value={difficulty}
            onChange={(event) => setDifficulty(event.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-3"
          >
            <option value="">All levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>

        {loading && <p>Loading assessments...</p>}
        {error && <p className="text-red-400">{error}</p>}

        {!loading && !error && assessments.length === 0 && (
          <p className="text-slate-400">
            No assessments are available yet.
          </p>
        )}

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {assessments.map((assessment) => (
            <article
              key={assessment.id}
              className="rounded-xl border border-slate-800 bg-slate-900 p-6"
            >
              <span className="text-xs uppercase text-indigo-400">
                {assessment.difficulty}
              </span>

              <h2 className="mt-3 text-xl font-semibold">
                {assessment.title}
              </h2>

              <p className="mt-2 text-sm text-slate-400">
                {assessment.description || "Test your skill knowledge."}
              </p>

              <p className="mt-4 text-sm text-slate-500">
                Duration: {assessment.duration_minutes} minutes
              </p>

              <button
                onClick={() => navigate(`/assessments/${assessment.id}`)}
                className="mt-6 w-full rounded-lg bg-indigo-600 px-4 py-3 font-medium hover:bg-indigo-500"
              >
                Start assessment
              </button>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}