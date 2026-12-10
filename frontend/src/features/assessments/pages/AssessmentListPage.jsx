
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  History,
  ArrowRight,
  Clock3,
  Code2,
  BrainCircuit,
  Database,
  Layers3,
  Sparkles,
  ClipboardList,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { getAssessments } from "../../../services/assessmentService";
import BrandLogo from "../../../components/common/BrandLogo";

const difficultyStyles = {
  beginner: "bg-emerald-50 text-emerald-700 border-emerald-200",
  intermediate: "bg-indigo-50 text-indigo-700 border-indigo-200",
  advanced: "bg-purple-50 text-purple-700 border-purple-200",
};

const icons = [Code2, BrainCircuit, Database, Layers3];

function AssessmentCard({ assessment, index, onStart }) {
  const Icon = icons[index % icons.length];

  return (
    <article className="group flex flex-col rounded-2xl border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl hover:shadow-violet-100/70">
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-violet-100 bg-gradient-to-br from-violet-50 to-indigo-50 text-violet-600">
          <Icon size={24} />
        </div>

        <span
          className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
            difficultyStyles[assessment.difficulty] ||
            "border-gray-200 bg-gray-50 text-gray-600"
          }`}
        >
          {assessment.difficulty}
        </span>
      </div>

      <h2 className="mt-5 text-lg font-bold leading-snug text-gray-900">
        {assessment.title}
      </h2>

      <p className="mt-3 flex-grow text-sm leading-6 text-gray-600">
        {assessment.description ||
          "Evaluate your knowledge and discover your strengths."}
      </p>

      <div className="mt-5 flex items-center gap-2 border-t border-gray-100 pt-4 text-sm text-gray-500">
        <Clock3 size={16} className="text-violet-500" />
        <span>{assessment.duration_minutes} minutes</span>
      </div>

      <button
        onClick={() => onStart(assessment)}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-100 transition hover:brightness-110"
      >
        Start Assessment
        <ArrowRight size={17} />
      </button>
    </article>
  );
}

export default function AssessmentListPage() {
  const navigate = useNavigate();

  const [assessments, setAssessments] = useState([]);
  const [difficulty, setDifficulty] = useState("");
  const [search, setSearch] = useState("");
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

        if (active) {
          setAssessments(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.detail ||
              "Unable to load assessments."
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

  const filteredAssessments = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return assessments;

    return assessments.filter((assessment) =>
      `${assessment.title} ${assessment.description || ""} ${assessment.difficulty}`
        .toLowerCase()
        .includes(query)
    );
  }, [assessments, search]);

  function handleStart(assessment) {
    navigate(`/assessments/${assessment.id}`, {
      state: { assessment },
    });
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-purple-100 via-slate-50 to-blue-100 pb-16">
      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-white/70 bg-white/80 shadow-sm backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <BrandLogo />

          <button
            onClick={() => navigate("/dashboard")}
            className="rounded-xl px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-violet-50 hover:text-violet-700"
          >
            Dashboard
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 pt-10 sm:px-8">
        {/* Heading */}
        <section className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-100 bg-white/70 px-3 py-1.5 text-xs font-semibold text-violet-700">
              <Sparkles size={14} />
              Test your technical skills
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              Skill Assessments
            </h1>

            <p className="mt-3 max-w-xl text-base leading-7 text-gray-600">
              Evaluate your knowledge, identify your strengths, and track
              your technical growth.
            </p>
          </div>

          <button
            onClick={() => navigate("/assessments/history")}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white/80 px-5 py-3 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-white hover:shadow-md"
          >
            <History size={17} />
            Assessment History
          </button>
        </section>

        {/* Overview */}
        <section className="mt-9 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/80 bg-white/70 p-5 shadow-sm backdrop-blur-md">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
                <ClipboardList size={22} />
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Available assessments
                </p>
                <p className="mt-1 text-2xl font-bold text-gray-900">
                  {loading ? "—" : assessments.length}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/80 bg-white/70 p-5 shadow-sm backdrop-blur-md">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
                <BrainCircuit size={22} />
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Selected difficulty
                </p>
                <p className="mt-1 text-lg font-bold capitalize text-gray-900">
                  {difficulty || "All levels"}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Search and filters */}
        <section className="mt-9 rounded-2xl border border-white/80 bg-white/70 p-5 shadow-sm backdrop-blur-md">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search assessments..."
                className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
              />
            </div>

            <select
              value={difficulty}
              onChange={(event) => setDifficulty(event.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
            >
              <option value="">All difficulty levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
        </section>

        {/* Assessment cards */}
        <section className="mt-9">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Explore Assessments
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {filteredAssessments.length} assessment
                {filteredAssessments.length !== 1 ? "s" : ""} found
              </p>
            </div>
          </div>

          {loading && (
            <div className="rounded-2xl border border-white/80 bg-white/70 p-12 text-center text-gray-600">
              <RefreshCw
                className="mx-auto mb-3 animate-spin text-violet-600"
                size={26}
              />
              Loading assessments...
            </div>
          )}

          {!loading && error && (
            <div className="rounded-2xl border border-red-200 bg-white/80 p-8 text-center">
              <AlertCircle
                size={28}
                className="mx-auto mb-3 text-red-500"
              />
              <p className="text-sm text-red-600">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-4 rounded-lg bg-violet-600 px-5 py-2 text-sm font-semibold text-white hover:bg-violet-700"
              >
                Retry
              </button>
            </div>
          )}

          {!loading && !error && filteredAssessments.length === 0 && (
            <div className="rounded-2xl border border-white/80 bg-white/70 p-12 text-center">
              <ClipboardList
                size={34}
                className="mx-auto mb-3 text-gray-400"
              />
              <h3 className="font-semibold text-gray-800">
                No assessments found
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Try another search term or difficulty level.
              </p>
            </div>
          )}

          {!loading && !error && filteredAssessments.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredAssessments.map((assessment, index) => (
                <AssessmentCard
                  key={assessment.id}
                  assessment={assessment}
                  index={index}
                  onStart={handleStart}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
