import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  ArrowRight,
  Code2,
  BrainCircuit,
  Database,
  Layers3,
  ChevronDown,
} from "lucide-react";

import { getAssessments } from "../../../services/assessmentService";
import Header from "../../../components/layout/Header";

// Mapping for visual variety based on index
const visualVariants = [
  {
    icon: Code2,
    iconColor: "text-indigo-600",
    iconBg: "bg-indigo-100",
  },
  {
    icon: Database,
    iconColor: "text-emerald-600",
    iconBg: "bg-emerald-100",
  },
  {
    icon: BrainCircuit,
    iconColor: "text-sky-600",
    iconBg: "bg-sky-100",
  },
  {
    icon: Layers3,
    iconColor: "text-purple-600",
    iconBg: "bg-purple-100",
  },
];

const difficultyStyles = {
  beginner: "bg-emerald-100 text-emerald-700",
  intermediate: "bg-indigo-100 text-indigo-700",
  advanced: "bg-purple-100 text-purple-700",
};

const filterCategories = [
  { id: "all", label: "All" },
  { id: "technical", label: "Technical" },
  { id: "ai", label: "AI & Machine Learning" },
  { id: "system", label: "System Design" },
];

export default function AssessmentListPage() {
  const navigate = useNavigate();

  const [assessments, setAssessments] = useState([]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const data = await getAssessments();
        if (active) setAssessments(data || []);
      } catch (err) {
        console.error("Failed to load assessments", err);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const filteredAssessments = useMemo(() => {
    let result = assessments;

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          (a.description && a.description.toLowerCase().includes(q))
      );
    }

    if (activeCategory !== "all") {
      if (activeCategory === "technical") {
        result = result.filter((a) => a.title.toLowerCase().includes("python") || a.title.toLowerCase().includes("full-stack"));
      } else if (activeCategory === "ai") {
        result = result.filter((a) => a.title.toLowerCase().includes("ai") || a.title.toLowerCase().includes("machine"));
      } else if (activeCategory === "system") {
        result = result.filter((a) => a.title.toLowerCase().includes("system"));
      }
    }
    return result;
  }, [assessments, search, activeCategory]);

  // Stats
  const totalAvailable = assessments.length;
  const completedAssessments = assessments.filter((a) => a.status === "completed").length;
  const activeAssessments = assessments.filter((a) => a.status === "in_progress").length;
  const averageScore = completedAssessments
    ? Math.round(
        assessments
          .filter((a) => a.status === "completed" && a.score)
          .reduce((sum, a) => sum + a.score, 0) / completedAssessments
      )
    : 0;

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20">
      
      <main className="mx-auto max-w-7xl px-4 sm:px-6 pt-10">
        
        <Header
          eyebrow="Assessment Library"
          title="Assessments"
          description="Evaluate your skills, uncover gaps, and advance your career journey."
          actions={
            <>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Completed:</p>
                <p className="text-2xl font-bold text-slate-900">{completedAssessments}/{totalAvailable || 0}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Active Assessments:</p>
                <p className="text-2xl font-bold text-slate-900">{activeAssessments}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Average Score:</p>
                <p className="text-2xl font-bold text-slate-900">{averageScore}%</p>
              </div>
            </>
          }
          className="mb-10"
        />

        {/* Filters & Search Row */}
        <div className="flex flex-col xl:flex-row items-center justify-between gap-4 mb-8">
          <div className="relative w-full xl:w-80">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search assessments..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 shadow-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
            />
          </div>

          <div className="flex flex-1 items-center gap-2 overflow-x-auto pb-2 xl:pb-0 w-full xl:w-auto">
            {filterCategories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold transition-all ${
                  activeCategory === cat.id
                    ? "bg-violet-600 text-white shadow-sm"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="w-full xl:w-auto">
            <button className="flex w-full xl:w-auto items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 transition">
              Sort by: Recommended
              <ChevronDown size={16} className="text-slate-400" />
            </button>
          </div>
        </div>

        {/* Loading State */}
        {loading && <div className="py-20 text-center text-slate-500">Loading assessments...</div>}

        {/* Empty State */}
        {!loading && filteredAssessments.length === 0 && (
          <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-16 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
              <Search className="text-slate-400" size={28} />
            </div>
            <h3 className="text-lg font-bold text-slate-900">No assessments found</h3>
            <p className="mt-2 text-sm text-slate-500">
              {search || activeCategory !== "all"
                ? "Try adjusting your search or filter."
                : "There are no assessments available right now."}
            </p>
          </div>
        )}

        {/* Grid */}
        {!loading && filteredAssessments.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredAssessments.map((assessment, index) => {
              const variant = visualVariants[index % visualVariants.length];
              const Icon = variant.icon;
              const diffClass = difficultyStyles[assessment.difficulty?.toLowerCase()] || difficultyStyles.intermediate;

              return (
                <div
                  key={assessment.id}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                >
                  <div className="mb-4 flex items-start justify-between">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${variant.iconBg} ${variant.iconColor}`}>
                      <Icon size={24} />
                    </div>
                  </div>

                  <h2 className="text-lg font-bold text-slate-900 leading-tight mb-2">
                    {assessment.title}
                  </h2>

                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${diffClass}`}>
                      {assessment.difficulty || "Intermediate"}
                    </span>
                    {assessment.duration_minutes && (
                      <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                        {assessment.duration_minutes} mins
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-slate-500 mb-6 flex-grow line-clamp-3">
                    {assessment.description || "Evaluate your knowledge and discover your strengths."}
                  </p>

                  <div className="mt-auto flex items-center justify-between pt-4 border-t border-slate-100">
                    <button
                      onClick={() => navigate(`/assessments/${assessment.id}`, { state: { assessment } })}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-violet-700 hover:to-indigo-700"
                    >
                      Start Assessment
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}