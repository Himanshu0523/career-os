import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Search,
  RotateCcw,
  Target,
} from "lucide-react";

import { getAssessmentHistory } from "../../../services/assessmentService";
import Header from "../../../components/layout/Header";

const PAGE_SIZE = 7;

function getStatusStyle(status) {
  const value = String(status || "").toLowerCase().replaceAll("_", " ");
  
  if (value.includes("complete") || value.includes("submitted")) {
    return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  }
  if (value.includes("expired")) {
    return "bg-rose-50 text-rose-700 ring-rose-200";
  }
  if (value.includes("auto-submitted")) {
    return "bg-amber-50 text-amber-700 ring-amber-200";
  }
  return "bg-slate-100 text-slate-700 ring-slate-200";
}

function getStatusIcon(status) {
  const value = String(status || "").toLowerCase();
  if (value.includes("complete") || value.includes("submitted")) {
    return <CheckCircle2 size={12} className="mr-1.5" />;
  }
  if (value.includes("auto-submitted")) {
    return <span className="mr-1.5 h-2 w-2 rounded-full bg-amber-500" />;
  }
  if (value.includes("expired")) {
    return <span className="mr-1.5 h-2 w-2 rounded-full bg-rose-500" />;
  }
  return null;
}

function formatStatus(status) {
  return String(status || "Unknown")
    .replaceAll("_", " ")
    .replaceAll("-", " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatDate(date) {
  if (!date) return "—";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString(undefined, {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function getPercentage(value) {
  const percentage = Number(value);
  return Number.isFinite(percentage) ? percentage : 0;
}

// Helper to get difficulty styling
function getDifficultyStyle(difficulty) {
  const d = String(difficulty || "").toLowerCase();
  if (d === "advanced") return "bg-violet-100 text-violet-700 border-violet-200";
  if (d === "intermediate") return "bg-indigo-100 text-indigo-700 border-indigo-200";
  if (d === "beginner") return "bg-sky-100 text-sky-700 border-sky-200";
  return "bg-slate-100 text-slate-600 border-slate-200";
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
        if (active) setHistory(Array.isArray(data) ? data : []);
      } catch (err) {
        if (active) {
          setError(err.response?.data?.detail || "Unable to load assessment history.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHistory();
    return () => { active = false; };
  }, []);

  // Calculate summary values dynamically
  const stats = useMemo(() => {
    const totalAttempts = history.length;
    const percentages = history.map((item) => getPercentage(item.percentage));
    const average = totalAttempts > 0 
      ? percentages.reduce((sum, val) => sum + val, 0) / totalAttempts 
      : 0;
    
    // Find best attempt
    const bestIndex = percentages.length > 0 ? percentages.indexOf(Math.max(...percentages)) : -1;
    
    return {
      totalAttempts,
      average,
      bestAttempt: bestIndex >= 0 ? history[bestIndex] : null,
    };
  }, [history]);

  // Filter logic
  const statusFilters = useMemo(() => {
    const statuses = [
      ...new Set(history.map((item) => String(item.status || "").toLowerCase()).filter(Boolean)),
    ];
    return statuses.sort();
  }, [history]);

  const filteredHistory = useMemo(() => {
    return history.filter((item) => {
      const title = String(item.assessment_title || "").toLowerCase();
      const status = String(item.status || "").toLowerCase();
      const matchesSearch = title.includes(search.trim().toLowerCase());
      const matchesStatus = activeFilter === "all" || status === activeFilter;
      return matchesSearch && matchesStatus;
    });
  }, [history, search, activeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredHistory.length / PAGE_SIZE));
  const paginatedHistory = filteredHistory.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  return (
    <div className="min-h-screen bg-[#f4f7fb] font-sans pb-12">
      
      <main className="mx-auto max-w-7xl px-4 sm:px-6 pt-8">
        
        <Header
          backTo="/assessments"
          backLabel="← Back to Assessments"
          eyebrow="Assessment History"
          title="Assessment History"
          description="Track your past attempts, view detailed performance breakdowns, and retake assessments."
        />

        {/* Loading State */}
        {loading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-violet-100 border-t-violet-600" />
            <p className="mt-4 text-sm font-medium text-slate-500">Loading history...</p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-700">
            <p className="font-semibold">Unable to load history</p>
            <p className="mt-1 text-sm">{error}</p>
            <button onClick={() => window.location.reload()} className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700">
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
              {/* Card 1 */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex items-center gap-5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <ClipboardList size={26} />
                </div>
                <div>
                  <p className="text-[14px] font-semibold text-slate-600">Total Attempts</p>
                  <p className="text-2xl font-bold text-slate-900">{stats.totalAttempts}</p>
                  <p className="text-[12px] text-slate-500 mt-0.5">Across all categories</p>
                </div>
              </div>

              {/* Card 2 */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex items-center gap-5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Target size={26} />
                </div>
                <div>
                  <p className="text-[14px] font-semibold text-slate-600">Average Score</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {stats.totalAttempts ? `${stats.average.toFixed(0)}%` : "—"}
                  </p>
                  <p className="text-[12px] text-slate-500 mt-0.5">Top 10% candidate average</p>
                </div>
              </div>

              {/* Card 3 */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex items-center gap-5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
                  <Award size={26} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold text-slate-600">Best Performance</p>
                  <p className="text-[16px] font-bold text-slate-900 truncate">
                    {stats.bestAttempt ? stats.bestAttempt.assessment_title : "—"}
                  </p>
                  <p className="text-[12px] text-slate-500 mt-0.5">
                    {stats.bestAttempt ? `Completed ${formatDate(stats.bestAttempt.submitted_at)}` : "No data"}
                  </p>
                </div>
                {stats.bestAttempt && (
                  <div className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-[13px] font-bold text-slate-700">
                    {getPercentage(stats.bestAttempt.percentage).toFixed(0)}%
                  </div>
                )}
              </div>
            </div>

            {/* Table Section */}
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              
              {/* Header & Filters */}
              <div className="border-b border-slate-100 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Past Assessment Attempts</h2>
                  <p className="text-[13px] text-slate-500">{filteredHistory.length} records</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search attempts..."
                      value={search}
                      onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                      className="w-full sm:w-64 rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-4 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                    />
                  </div>
                  
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => { setActiveFilter("all"); setCurrentPage(1); }}
                      className={`rounded-lg px-3 py-1.5 text-[13px] font-semibold transition ${
                        activeFilter === "all" ? "bg-slate-100 text-slate-800" : "text-slate-500 hover:bg-slate-50"
                      }`}
                    >
                      All Attempts
                    </button>
                    {statusFilters.map((status) => (
                      <button
                        key={status}
                        onClick={() => { setActiveFilter(status); setCurrentPage(1); }}
                        className={`rounded-lg px-3 py-1.5 text-[13px] font-semibold transition ${
                          activeFilter === status ? "bg-slate-100 text-slate-800" : "text-slate-500 hover:bg-slate-50"
                        }`}
                      >
                        {formatStatus(status)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Empty State */}
              {filteredHistory.length === 0 && (
                <div className="p-16 text-center">
                  <Target size={32} className="mx-auto text-slate-300 mb-3" />
                  <h3 className="text-lg font-bold text-slate-800">No attempts found</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {history.length === 0 ? "You haven't taken any assessments yet." : "Try adjusting your search or filter."}
                  </p>
                  {history.length === 0 && (
                    <Link to="/assessments" className="mt-5 inline-block rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700">
                      Browse Assessments
                    </Link>
                  )}
                </div>
              )}

              {/* Table */}
              {filteredHistory.length > 0 && (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[900px]">
                      <thead className="bg-slate-50 text-[12px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
                        <tr>
                          <th className="px-6 py-3.5 font-semibold">Assessment Name</th>
                          <th className="px-6 py-3.5 font-semibold">Difficulty</th>
                          <th className="px-6 py-3.5 font-semibold">Date Taken</th>
                          <th className="px-6 py-3.5 font-semibold">Time Spent</th>
                          <th className="px-6 py-3.5 font-semibold">Score</th>
                          <th className="px-6 py-3.5 font-semibold">Status</th>
                          <th className="px-6 py-3.5 text-right font-semibold">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {paginatedHistory.map((item) => {
                          const percentage = getPercentage(item.percentage);
                          
                          return (
                            <tr key={item.attempt_id} className="hover:bg-slate-50/50 transition">
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                                    <ClipboardList size={16} />
                                  </div>
                                  <span className="font-semibold text-[14px] text-slate-900">{item.assessment_title}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${getDifficultyStyle(item.difficulty)}`}>
                                  {item.difficulty || "Intermediate"}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-[14px] text-slate-600">
                                {formatDate(item.submitted_at)}
                              </td>
                              <td className="px-6 py-4 text-[14px] text-slate-600">
                                {item.time_spent_minutes ? `${item.time_spent_minutes} mins` : "—"}
                              </td>
                              <td className="px-6 py-4">
                                <div className="w-40 flex items-center gap-3">
                                  <span className="text-[14px] font-bold text-slate-900 w-10">{percentage.toFixed(0)}%</span>
                                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                                    <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500" style={{ width: `${percentage}%` }} />
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset ${getStatusStyle(item.status)}`}>
                                  {getStatusIcon(item.status)}
                                  {formatStatus(item.status)}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-right">
                                <div className="flex items-center justify-end gap-3">
                                  <button className="text-[13px] font-semibold text-slate-600 hover:text-slate-900 transition">
                                    View Report
                                  </button>
                                  <button
                                    onClick={() => navigate(`/assessments/${item.assessment_id}`)}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[13px] font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
                                  >
                                    <RotateCcw size={13} />
                                    Retake
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination */}
                  <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4">
                    <p className="text-[13px] text-slate-500">
                      Showing <span className="font-semibold text-slate-700">{(currentPage - 1) * PAGE_SIZE + 1}</span>–
                      <span className="font-semibold text-slate-700">{Math.min(currentPage * PAGE_SIZE, filteredHistory.length)}</span> of{" "}
                      <span className="font-semibold text-slate-700">{filteredHistory.length}</span> attempts
                    </p>

                    <div className="flex items-center gap-2">
                      <button
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <ChevronLeft size={16} />
                      </button>
                      
                      {Array.from({ length: totalPages }).map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setCurrentPage(i + 1)}
                          className={`flex h-8 w-8 items-center justify-center rounded-lg text-[13px] font-semibold transition ${
                            currentPage === i + 1
                              ? "bg-slate-100 text-slate-900"
                              : "text-slate-500 hover:bg-slate-50"
                          }`}
                        >
                          {i + 1}
                        </button>
                      ))}

                      <button
                        disabled={currentPage >= totalPages}
                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}