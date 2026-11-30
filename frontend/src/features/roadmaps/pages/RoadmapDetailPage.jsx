import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getRoadmap,
  getRoadmapProgress,
  regenerateRoadmap,
  updateRoadmapTask,
} from "../../../services/roadmapService";

export default function RoadmapDetailPage() {
  const { roadmapId } = useParams();

  const [roadmap, setRoadmap] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingTask, setUpdatingTask] = useState(null);

  const [durationWeeks, setDurationWeeks] = useState(12);
  const [weeklyHours, setWeeklyHours] = useState(10);
  const [regenerating, setRegenerating] = useState(false);

  const loadRoadmap = useCallback(async () => {
    const [roadmapData, progressData] = await Promise.all([
      getRoadmap(roadmapId),
      getRoadmapProgress(roadmapId),
    ]);

    setRoadmap(roadmapData);
    setProgress(progressData);
    setDurationWeeks(roadmapData.duration_weeks);
    setWeeklyHours(roadmapData.weekly_hours);
  }, [roadmapId]);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [roadmapData, progressData] = await Promise.all([
          getRoadmap(roadmapId),
          getRoadmapProgress(roadmapId),
        ]);

        if (active) {
          setRoadmap(roadmapData);
          setProgress(progressData);
          setDurationWeeks(roadmapData.duration_weeks);
          setWeeklyHours(roadmapData.weekly_hours);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.detail || "Unable to load this roadmap."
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
  }, [roadmapId]);

  async function handleTaskChange(taskId, checked) {
    setUpdatingTask(taskId);
    setError("");

    try {
      await updateRoadmapTask(roadmapId, taskId, checked);
      await loadRoadmap();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to update this task."
      );
    } finally {
      setUpdatingTask(null);
    }
  }

  async function handleRegenerate(event) {
    event.preventDefault();
    setRegenerating(true);
    setError("");

    try {
      await regenerateRoadmap(roadmapId, {
        duration_weeks: Number(durationWeeks),
        weekly_hours: Number(weeklyHours),
      });

      await loadRoadmap();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to regenerate roadmap."
      );
    } finally {
      setRegenerating(false);
    }
  }

  if (loading) {
    return <main className="p-8 text-white">Loading roadmap...</main>;
  }

  if (error && !roadmap) {
    return <main className="p-8 text-red-400">{error}</main>;
  }

  if (!roadmap) return null;

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white md:p-10">
      <div className="mx-auto max-w-5xl">
        <Link to="/roadmaps" className="text-sm text-indigo-400">
          ← All roadmaps
        </Link>

        <h1 className="mt-5 text-3xl font-bold">{roadmap.title}</h1>
        <p className="mt-2 text-slate-400">{roadmap.description}</p>

        <form
          onSubmit={handleRegenerate}
          className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-5"
        >
          <h2 className="font-semibold">Adjust your learning plan</h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="text-sm text-slate-300">
              Duration (weeks)
              <input
                type="number"
                min="1"
                max="52"
                value={durationWeeks}
                onChange={(event) => setDurationWeeks(event.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-white"
              />
            </label>

            <label className="text-sm text-slate-300">
              Hours per week
              <input
                type="number"
                min="1"
                max="60"
                value={weeklyHours}
                onChange={(event) => setWeeklyHours(event.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-white"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={regenerating}
            className="mt-4 rounded-lg bg-indigo-600 px-5 py-2.5 font-medium hover:bg-indigo-500 disabled:opacity-50"
          >
            {regenerating ? "Regenerating..." : "Regenerate roadmap"}
          </button>

          <p className="mt-2 text-xs text-slate-500">
            Completed tasks with matching titles will remain completed.
          </p>
        </form>

        {error && (
          <p role="alert" className="mt-4 text-red-400">
            {error}
          </p>
        )}

        {progress && (
          <section className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
            <div className="flex flex-wrap justify-between gap-3">
              <h2 className="font-semibold">Overall progress</h2>
              <span>{progress.progress_percentage}%</span>
            </div>

            <div
              className="mt-4 h-3 overflow-hidden rounded-full bg-slate-700"
              role="progressbar"
              aria-label="Roadmap completion"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress.progress_percentage}
            >
              <div
                className="h-full rounded-full bg-indigo-500 transition-all"
                style={{ width: `${progress.progress_percentage}%` }}
              />
            </div>

            <p className="mt-3 text-sm text-slate-400">
              {progress.completed_tasks} completed · {progress.pending_tasks}{" "}
              pending · {progress.total_tasks} total tasks
            </p>
          </section>
        )}

        <section className="mt-8 space-y-6">
          {roadmap.phases?.map((phase) => (
            <article
              key={phase.id}
              className="rounded-xl border border-slate-800 bg-slate-900 p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-semibold">
                  Phase {phase.sequence}: {phase.title}
                </h2>

                <span className="text-sm text-slate-400">
                  {phase.duration_weeks} weeks
                </span>
              </div>

              <p className="mt-2 text-slate-400">{phase.description}</p>

              <div className="mt-5 space-y-3">
                {phase.tasks?.map((task) => (
                  <label
                    key={task.id}
                    className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-800 p-4"
                  >
                    <input
                      type="checkbox"
                      checked={task.is_completed}
                      disabled={updatingTask === task.id}
                      onChange={(event) =>
                        handleTaskChange(task.id, event.target.checked)
                      }
                      className="mt-1 h-4 w-4 accent-indigo-500"
                    />

                    <div className="min-w-0 flex-1">
                      <p
                        className={
                          task.is_completed
                            ? "font-medium text-slate-500 line-through"
                            : "font-medium text-white"
                        }
                      >
                        {task.title}
                      </p>

                      {task.description && (
                        <p className="mt-1 text-sm text-slate-400">
                          {task.description}
                        </p>
                      )}

                      <p className="mt-2 text-xs text-slate-500">
                        Estimated time: {task.estimated_hours} hours
                      </p>

                      {task.resource_url && (
                        <a
                          href={task.resource_url}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-block text-sm text-indigo-400"
                        >
                          Learning resource →
                        </a>
                      )}
                    </div>
                  </label>
                ))}
              </div>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}