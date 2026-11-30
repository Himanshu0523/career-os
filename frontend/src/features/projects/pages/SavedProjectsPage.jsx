import { useEffect, useState } from "react";
import {
  getSavedProjects,
  updateSavedProjectStatus,
} from "../../../services/projectService";

const STATUS_OPTIONS = [
  { value: "saved", label: "Saved" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
];

export default function SavedProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadProjects() {
      try {
        const data = await getSavedProjects();
        if (active) {
          setProjects(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.detail ||
              "Unable to load saved projects."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProjects();

    return () => {
      active = false;
    };
  }, []);

  async function handleStatusChange(savedProjectId, status) {
    try {
      setUpdatingId(savedProjectId);
      setError("");

      const updated = await updateSavedProjectStatus(
        savedProjectId,
        status
      );

      setProjects((current) =>
        current.map((item) =>
          item.id === savedProjectId ? updated : item
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to update project status."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  const completedCount = projects.filter(
    (item) => item.status === "completed"
  ).length;

  const inProgressCount = projects.filter(
    (item) => item.status === "in_progress"
  ).length;

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 p-8 text-white">
        Loading your saved projects...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white md:p-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <p className="text-sm font-medium text-indigo-400">
            CAREEROS / PROJECT TRACKER
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            My Projects
          </h1>

          <p className="mt-2 text-slate-400">
            Save practical projects and track your learning progress.
          </p>
        </header>

        {error && (
          <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-red-300">
            {error}
          </div>
        )}

        <section className="mb-8 grid gap-4 sm:grid-cols-3">
          <StatCard label="Saved Projects" value={projects.length} />
          <StatCard label="In Progress" value={inProgressCount} />
          <StatCard label="Completed" value={completedCount} />
        </section>

        {projects.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center">
            <h2 className="text-xl font-semibold">
              No saved projects yet
            </h2>

            <p className="mt-2 text-slate-400">
              Explore project recommendations and save a project to
              start building your portfolio.
            </p>
          </div>
        ) : (
          <section className="grid gap-5 md:grid-cols-2">
            {projects.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h2 className="text-xl font-semibold">
                    {item.project.title}
                  </h2>

                  <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs text-indigo-300">
                    {item.project.difficulty}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  {item.project.description}
                </p>

                <div className="mt-5">
                  <p className="text-sm text-slate-400">
                    Estimated time
                  </p>
                  <p className="mt-1 font-medium">
                    {item.project.estimated_hours} hours
                  </p>
                </div>

                <div className="mt-5">
                  <label
                    htmlFor={`status-${item.id}`}
                    className="mb-2 block text-sm text-slate-300"
                  >
                    Project status
                  </label>

                  <select
                    id={`status-${item.id}`}
                    value={item.status}
                    disabled={updatingId === item.id}
                    onChange={(event) =>
                      handleStatusChange(item.id, event.target.value)
                    }
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500 disabled:opacity-50"
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <option
                        key={option.value}
                        value={option.value}
                      >
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                {item.completed_at && (
                  <p className="mt-3 text-sm text-emerald-400">
                    Completed:{" "}
                    {new Date(item.completed_at).toLocaleDateString()}
                  </p>
                )}
              </article>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-2 text-3xl font-bold">{value}</p>
    </div>
  );
}