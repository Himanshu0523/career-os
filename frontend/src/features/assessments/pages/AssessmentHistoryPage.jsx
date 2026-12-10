
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Award,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  History,
  RotateCcw,
  Search,
  Target,
  TrendingUp,
} from "lucide-react";

import { getAssessmentHistory } from "../../../services/assessmentService";

const PAGE_SIZE = 6;

function getStatusStyle(status) {
  const value = String(status || "").toLowerCase().replaceAll("_", " ");

  if (value.includes("complete") || value.includes("submitted")) {
    return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  }

  if (value.includes("expired")) {
    return "bg-rose-50 text-rose-700 ring-rose-200";
  }

  if (value.includes("progress")) {
    return "bg-amber-50 text-amber-700 ring-amber-200";
  }

  return "bg-slate-100 text-slate-700 ring-slate-200";
}

function formatStatus(status) {
  return String(status || "Unknown")
    .replaceAll("_", " ")
    .replaceAll("-", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function formatDate(date) {
  if (!date) return "Not submitted";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getPercentage(value) {
  const percentage = Number(value);
  return Number.isFinite(percentage) ? percentage : 0;
}

export default function AssessmentHistoryPage() {
  const navigate = useNavigate();

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    let active = true;

    async function loadHistory() {
      try {
        const data = await getAssessmentHistory();

        if (active) {
          setHistory(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.detail ||
              "Unable to load assessment history."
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

  // Calculate summary values from actual backend records.
  const stats = useMemo(() => {
    const totalAttempts = history.length;

    const percentages = history.map((item) =>
      getPercentage(item.percentage)
    );

    const average =
      totalAttempts > 0
        ? percentages.reduce((sum, value) => sum + value, 0) /
          totalAttempts
        : 0;

    const bestIndex =
      percentages.length > 0
        ? percentages.indexOf(Math.max(...percentages))
        : -1;

    return {
      totalAttempts,
      average,
      bestAttempt: bestIndex >= 0 ? history[bestIndex] : null,
    };
  }, [history]);

  // Build filter options from statuses returned by the backend.
  const statusFilters = useMemo(() => {
    const statuses = [
      ...new Set(
        history
          .map((item) => String(item.status || "").toLowerCase())
          .filter(Boolean)
      ),
    ];

    return statuses.sort();
  }, [history]);

  // Search and filter actual assessment records.
  const filteredHistory = useMemo(() => {
    return history.filter((item) => {
      const title = String(item.assessment_title || "").toLowerCase();
      const status = String(item.status || "").toLowerCase();

      const matchesSearch =
        title.includes(search.trim().toLowerCase());

      const matchesStatus =
        activeFilter === "all" || status === activeFilter;

      return matchesSearch && matchesStatus;
    });
  }, [history, search, activeFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredHistory.length / PAGE_SIZE)
  );

  const paginatedHistory = filteredHistory.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  function handleSearch(value) {
    setSearch(value);
    setCurrentPage(1);
  }

  function handleFilter(value) {
    setActiveFilter(value);
    setCurrentPage(1);
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-white px-4 py-8 text-slate-900 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <header className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-indigo-600">
              <History size={17} />
              <span>YOUR LEARNING JOURNEY</span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Assessment History
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
              Review your previous attempts, monitor your performance,
              and identify opportunities to improve.
            </p>
          </div>

          <button
            onClick={() => navigate("/assessments")}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700"
          >
            <ClipboardList size={18} />
            Browse Assessments
          </button>
        </header>

        {/* Loading */}
        {loading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
            <p className="mt-4 text-sm font-medium text-slate-500">
              Loading your assessment history...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
            <p className="font-semibold text-rose-700">
              Unable to load history
            </p>
            <p className="mt-1 text-sm text-rose-600">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            {/* Summary cards */}
            <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <article className="rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm shadow-indigo-100/50">
                <div className="flex items-center justify-between">
                  <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                    <ClipboardList size={22} />
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    All time
                  </span>
                </div>

                <p className="mt-5 text-3xl font-bold tabular-nums">
                  {stats.totalAttempts}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Total Attempts
                </p>
              </article>

              <article className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm shadow-emerald-100/50">
                <div className="flex items-center justify-between">
                  <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                    <TrendingUp size={22} />
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Average
                  </span>
                </div>

                <p className="mt-5 text-3xl font-bold tabular-nums">
                  {stats.totalAttempts
                    ? `${stats.average.toFixed(1)}%`
                    : "—"}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Average Score
                </p>
              </article>

              <article className="rounded-2xl border border-amber-100 bg-white p-6 shadow-sm shadow-amber-100/50">
                <div className="flex items-center justify-between">
                  <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                    <Award size={22} />
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Personal best
                  </span>
                </div>

                <p className="mt-5 text-3xl font-bold tabular-nums">
                  {stats.bestAttempt
                    ? `${getPercentage(
                        stats.bestAttempt.percentage
                      ).toFixed(1)}%`
                    : "—"}
                </p>
                <p className="mt-1 truncate text-sm text-slate-500">
                  {stats.bestAttempt
                    ? stats.bestAttempt.assessment_title
                    : "Best Performance"}
                </p>
              </article>
            </section>

            {/* History section */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

              {/* Search and filters */}
              <div className="border-b border-slate-100 p-5 sm:p-6">
                <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                  <div>
                    <h2 className="text-xl font-bold">
                      Previous Attempts
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      {filteredHistory.length} matching record
                      {filteredHistory.length !== 1 ? "s" : ""}
                    </p>
                  </div>

                  <div className="relative w-full lg:max-w-sm">
                    <Search
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      value={search}
                      onChange={(event) =>
                        handleSearch(event.target.value)
                      }
                      placeholder="Search assessments..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                    />
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    onClick={() => handleFilter("all")}
                    className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                      activeFilter === "all"
                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    All Attempts
                  </button>

                  {statusFilters.map((status) => (
                    <button
                      key={status}
                      onClick={() => handleFilter(status)}
                      className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                        activeFilter === status
                          ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {formatStatus(status)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Empty state */}
              {history.length === 0 && (
                <div className="px-6 py-16 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
                    <Target size={30} />
                  </div>
                  <h3 className="mt-5 text-xl font-bold">
                    No attempts yet
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                    Complete your first assessment to see your scores
                    and track your progress here.
                  </p>
                  <button
                    onClick={() => navigate("/assessments")}
                    className="mt-6 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                  >
                    Explore Assessments
                  </button>
                </div>
              )}

              {/* No search results */}
              {history.length > 0 && filteredHistory.length === 0 && (
                <div className="px-6 py-16 text-center">
                  <Search
                    size={30}
                    className="mx-auto text-slate-300"
                  />
                  <h3 className="mt-4 font-bold">
                    No matching attempts
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Try another search term or status filter.
                  </p>
                  <button
                    onClick={() => {
                      setSearch("");
                      handleFilter("all");
                    }}
                    className="mt-4 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    Clear filters
                  </button>
                </div>
              )}

              {/* Desktop table */}
              {filteredHistory.length > 0 && (
                <>
                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full text-left">
                      <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                        <tr>
                          <th className="px-6 py-4 font-semibold">
                            Assessment
                          </th>
                          <th className="px-6 py-4 font-semibold">
                            Submitted
                          </th>
                          <th className="px-6 py-4 font-semibold">
                            Score
                          </th>
                          <th className="px-6 py-4 font-semibold">
                            Status
                          </th>
                          <th className="px-6 py-4 text-right font-semibold">
                            Action
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {paginatedHistory.map((item) => {
                          const percentage = getPercentage(
                            item.percentage
                          );

                          return (
                            <tr
                              key={item.attempt_id}
                              className="transition hover:bg-indigo-50/30"
                            >
                              <td className="px-6 py-5">
                                <p className="font-semibold text-slate-800">
                                  {item.assessment_title}
                                </p>
                                <p className="mt-1 text-xs text-slate-400">
                                  Attempt ID:{" "}
                                  {String(item.attempt_id).slice(0, 8)}
                                </p>
                              </td>

                              <td className="px-6 py-5">
                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                  <CalendarDays
                                    size={15}
                                    className="text-slate-400"
                                  />
                                  {formatDate(item.submitted_at)}
                                </div>
                              </td>

                              <td className="px-6 py-5">
                                <div className="w-36">
                                  <div className="mb-2 flex items-center justify-between">
                                    <span className="text-sm font-bold text-slate-800">
                                      {percentage.toFixed(1)}%
                                    </span>
                                    <span className="text-xs text-slate-400">
                                      {item.score} / {item.total_marks}
                                    </span>
                                  </div>

                                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                    <div
                                      className="h-full rounded-full bg-indigo-500 transition-all"
                                      style={{
                                        width: `${Math.min(
                                          100,
                                          Math.max(0, percentage)
                                        )}%`,
                                      }}
                                    />
                                  </div>
                                </div>
                              </td>

                              <td className="px-6 py-5">
                                <span
                                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${getStatusStyle(
                                    item.status
                                  )}`}
                                >
                                  <CheckCircle2 size={13} />
                                  {formatStatus(item.status)}
                                </span>
                              </td>

                              <td className="px-6 py-5 text-right">
                                <button
                                  onClick={() =>
                                    navigate(
                                      `/assessments/${item.assessment_id}`
                                    )
                                  }
                                  className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 px-3 py-2 text-xs font-semibold text-indigo-600 transition hover:border-indigo-600 hover:bg-indigo-50"
                                >
                                  <RotateCcw size={14} />
                                  Retake
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile cards */}
                  <div className="space-y-3 p-4 md:hidden">
                    {paginatedHistory.map((item) => {
                      const percentage = getPercentage(
                        item.percentage
                      );

                      return (
                        <article
                          key={item.attempt_id}
                          className="rounded-xl border border-slate-200 p-4"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h3 className="font-semibold text-slate-800">
                                {item.assessment_title}
                              </h3>
                              <p className="mt-2 text-xs text-slate-500">
                                {formatDate(item.submitted_at)}
                              </p>
                            </div>

                            <span className="shrink-0 text-lg font-bold text-indigo-600">
                              {percentage.toFixed(1)}%
                            </span>
                          </div>

                          <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-indigo-500"
                              style={{
                                width: `${Math.min(
                                  100,
                                  Math.max(0, percentage)
                                )}%`,
                              }}
                            />
                          </div>

                          <div className="mt-4 flex items-center justify-between gap-3">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${getStatusStyle(
                                item.status
                              )}`}
                            >
                              {formatStatus(item.status)}
                            </span>

                            <button
                              onClick={() =>
                                navigate(
                                  `/assessments/${item.assessment_id}`
                                )
                              }
                              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600"
                            >
                              <RotateCcw size={15} />
                              Retake
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>

                  {/* Pagination */}
                  <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row">
                    <p className="text-xs text-slate-500">
                      Showing{" "}
                      {(currentPage - 1) * PAGE_SIZE + 1}–{" "}
                      {Math.min(
                        currentPage * PAGE_SIZE,
                        filteredHistory.length
                      )}{" "}
                      of {filteredHistory.length} attempts
                    </p>

                    <div className="flex items-center gap-2">
                      <button
                        disabled={currentPage === 1}
                        onClick={() =>
                          setCurrentPage((page) => Math.max(1, page - 1))
                        }
                        className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label="Previous page"
                      >
                        <ChevronLeft size={18} />
                      </button>

                      <span className="px-3 text-sm font-semibold text-slate-600">
                        {currentPage} / {totalPages}
                      </span>

                      <button
                        disabled={currentPage >= totalPages}
                        onClick={() =>
                          setCurrentPage((page) =>
                            Math.min(totalPages, page + 1)
                          )
                        }
                        className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label="Next page"
                      >
                        <ChevronRight size={18} />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
