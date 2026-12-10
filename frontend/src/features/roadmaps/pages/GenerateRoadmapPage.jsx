import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getCareers } from "../../../services/careerService";
import { generateRoadmap } from "../../../services/roadmapService";

export default function GenerateRoadmapPage() {
  const navigate = useNavigate();

  const [careers, setCareers] = useState([]);
  const [careerId, setCareerId] = useState("");
  const [durationWeeks, setDurationWeeks] = useState(12);
  const [weeklyHours, setWeeklyHours] = useState(10);
  const [loadingCareers, setLoadingCareers] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadCareers() {
      try {
        const data = await getCareers({ page: 1, page_size: 100 });
        if (active) {
          setCareers(data.items || []);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.detail || "Unable to load available careers."
          );
        }
      } finally {
        if (active) {
          setLoadingCareers(false);
        }
      }
    }

    loadCareers();

    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!careerId) {
      setError("Please select a target career.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const created = await generateRoadmap({
        career_id: careerId,
        duration_weeks: Number(durationWeeks),
        weekly_hours: Number(weeklyHours),
      });

      navigate(`/roadmaps/${created.id}`);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to generate roadmap."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white md:p-10">
      <div className="mx-auto max-w-3xl">
        <Link to="/roadmaps" className="text-sm text-indigo-400 hover:text-indigo-300">
          ← Back to roadmaps
        </Link>

        <h1 className="mt-5 text-3xl font-bold">Generate Learning Roadmap</h1>
        <p className="mt-2 text-slate-400">
          Build a structured weekly plan tailored to your target career and skill gaps.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-6 rounded-2xl border border-slate-800 bg-slate-900 p-6"
        >
          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300"
            >
              {error}
            </p>
          )}

          <div>
            <label htmlFor="career-select" className="mb-2 block text-sm font-medium text-slate-300">
              Target career
            </label>
            <select
              id="career-select"
              value={careerId}
              disabled={loadingCareers || submitting}
              onChange={(event) => setCareerId(event.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
            >
              <option value="">
                {loadingCareers ? "Loading careers..." : "Select a career"}
              </option>
              {careers.map((career) => (
                <option key={career.id} value={career.id}>
                  {career.title}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-300">
              Duration (weeks)
              <input
                type="number"
                min="1"
                max="52"
                value={durationWeeks}
                onChange={(event) => setDurationWeeks(event.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
              />
            </label>

            <label className="text-sm font-medium text-slate-300">
              Hours per week
              <input
                type="number"
                min="1"
                max="60"
                value={weeklyHours}
                onChange={(event) => setWeeklyHours(event.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting || loadingCareers || !careerId}
            className="w-full rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
          >
            {submitting ? "Generating roadmap..." : "Generate roadmap"}
          </button>
        </form>
      </div>
    </main>
  );
}

