
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getRoadmaps } from "../../../services/roadmapService";

export default function RoadmapListPage() {
  const [roadmaps, setRoadmaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadRoadmaps() {
      try {
        const data = await getRoadmaps();
        if (active) setRoadmaps(data);
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.detail || "Unable to load roadmaps."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadRoadmaps();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <main className="p-8 text-white">Loading roadmaps...</main>;
  }

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white md:p-10">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">My Learning Roadmaps</h1>
            <p className="mt-2 text-slate-400">
              Follow your personalised career development plans.
            </p>
          </div>

          <Link
            to="/roadmaps/generate"
            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            + Generate Roadmap
          </Link>
        </div>

        {error && (
          <p role="alert" className="mt-5 text-red-400">{error}</p>
        )}

        {!error && roadmaps.length === 0 && (
          <div className="mt-8 rounded-xl border border-slate-800 p-6">
            <p className="text-slate-300">
              You haven't generated a roadmap yet.
            </p>
            <Link
              to="/roadmaps/generate"
              className="mt-4 inline-block text-indigo-400 hover:text-indigo-300"
            >
              Generate your first roadmap →
            </Link>
          </div>
        )}

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {roadmaps.map((roadmap) => (
            <Link
              key={roadmap.id}
              to={`/roadmaps/${roadmap.id}`}
              className="rounded-xl border border-slate-800 bg-slate-900 p-6 transition hover:border-indigo-500"
            >
              <h2 className="text-xl font-semibold">{roadmap.title}</h2>

              <p className="mt-2 text-sm text-slate-400">
                {roadmap.duration_weeks} weeks · {roadmap.weekly_hours} hours/week
              </p>

              <p className="mt-4 text-sm text-indigo-400">
                Status: {roadmap.status}
              </p>

              <span className="mt-5 inline-block text-sm text-slate-300">
                View roadmap →
              </span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
