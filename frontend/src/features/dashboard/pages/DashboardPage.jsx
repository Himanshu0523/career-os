import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  BookOpen,
  Check,
  ChevronRight,
  Compass,
  FolderKanban,
  LayoutDashboard,
  LineChart,
  Lock,
  LogOut,
  Map,
  Menu,
  Sparkles,
  Target,
  X,
} from "lucide-react";

import { useAuth } from "../../../context/useAuth";
import BrandLogo from "../../../components/common/BrandLogo";
import { getAssessments, getAssessmentHistory } from "../../../services/assessmentService";
import { getMySkills, getSkills } from "../../../services/careerService";
import { getSavedProjects } from "../../../services/projectService";
import { getRoadmaps } from "../../../services/roadmapService";
import { getSkillGapReports } from "../../../services/skillGapService";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/roadmaps", label: "My AI Roadmap", icon: Map },
  { to: "/assessments", label: "Skill Assessment", icon: Target },
  { to: "/skill-gaps", label: "Skill Gap", icon: LineChart },
  { to: "/careers", label: "Career Catalog", icon: Compass },
  { to: "/projects/saved", label: "Saved Projects", icon: FolderKanban },
];

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function getStatusBadge(status) {
  if (status === "done") {
    return (
      <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
        Done
      </span>
    );
  }
  if (status === "in_progress") {
    return (
      <span className="inline-flex items-center rounded-full bg-violet-50 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700">
        In Progress
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-500">
      Locked
    </span>
  );
}

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    mySkills: [],
    allSkills: [],
    reports: [],
    roadmaps: [],
    assessments: [],
    history: [],
    savedProjects: [],
  });

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      const results = await Promise.allSettled([
        getMySkills(),
        getSkills(),
        getSkillGapReports(),
        getRoadmaps(),
        getAssessments(),
        getAssessmentHistory(),
        getSavedProjects(),
      ]);

      if (!active) return;

      const valueOf = (index, fallback) =>
        results[index]?.status === "fulfilled" && results[index].value
          ? results[index].value
          : fallback;

      setData({
        mySkills: valueOf(0, []),
        allSkills: valueOf(1, []),
        reports: valueOf(2, []),
        roadmaps: valueOf(3, []),
        assessments: valueOf(4, []),
        history: valueOf(5, []),
        savedProjects: valueOf(6, []),
      });
      setLoading(false);
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  const activeRoadmap = data.roadmaps[0] || null;
  const latestReport = data.reports[0] || null;

  const roadmapStats = useMemo(() => {
    if (!activeRoadmap) {
      return {
        percentage: 0,
        nextMilestone: "Generate your first roadmap",
        phases: [],
      };
    }

    const tasks =
      activeRoadmap.phases?.flatMap((phase) => phase.tasks || []) || [];
    const completed = tasks.filter((task) => task.is_completed).length;
    const percentage = tasks.length
      ? Math.round((completed / tasks.length) * 100)
      : 0;
    const nextTask = tasks.find((task) => !task.is_completed);

    return {
      percentage,
      nextMilestone: nextTask
        ? nextTask.title
        : activeRoadmap.status === "completed"
          ? "Roadmap Completed"
          : activeRoadmap.title,
      phases: activeRoadmap.phases || [],
    };
  }, [activeRoadmap]);

  const totalSkills = Math.max(data.allSkills.length, data.mySkills.length);
  const assessedCount = data.mySkills.length;
  const assessedPercent = totalSkills
    ? Math.round((assessedCount / totalSkills) * 100)
    : 0;

  const identifiedGaps = latestReport ? latestReport.missing_skills : 0;
  const totalRequired = latestReport ? latestReport.total_required_skills : 0;
  const gapBarPercent = totalRequired
    ? Math.round((identifiedGaps / totalRequired) * 100)
    : 0;

  const timelineSteps = useMemo(() => {
    if (roadmapStats.phases.length > 0) {
      let foundCurrent = false;
      return roadmapStats.phases.slice(0, 4).map((phase, index) => {
        let status = "locked";
        if (phase.is_completed) {
          status = "done";
        } else if (!foundCurrent) {
          status = "in_progress";
          foundCurrent = true;
        }
        return {
          number: String(index + 1).padStart(2, "0"),
          title: phase.title,
          description:
            phase.description ||
            `${phase.tasks?.length || 0} learning tasks · ${phase.duration_weeks} weeks`,
          status,
          to: `/roadmaps/${activeRoadmap.id}`,
        };
      });
    }

    const hasAssessment = data.history.length > 0 || assessedCount > 0;
    const hasReport = Boolean(latestReport);
    const hasRoadmap = Boolean(activeRoadmap);

    return [
      {
        number: "01",
        title: "Create Profile & Select Career",
        description: "Account configured. Browse target technology careers.",
        status: "done",
        to: "/careers",
      },
      {
        number: "02",
        title: "Skill Assessment",
        description: "Measure your current proficiency across core skills.",
        status: hasAssessment ? "done" : "in_progress",
        to: "/assessments",
      },
      {
        number: "03",
        title: "Skill Gap Analysis",
        description: "Identify priority gaps against your target career.",
        status: hasReport ? "done" : hasAssessment ? "in_progress" : "locked",
        to: "/skill-gaps",
      },
      {
        number: "04",
        title: "AI Learning Roadmap",
        description: "Generate a structured weekly plan and project tasks.",
        status: hasRoadmap ? "in_progress" : hasReport ? "in_progress" : "locked",
        to: "/roadmaps/generate",
      },
    ];
  }, [
    roadmapStats.phases,
    activeRoadmap,
    data.history.length,
    assessedCount,
    latestReport,
  ]);

  const recommendedActions = useMemo(() => {
    const firstAssessment = data.assessments[0];
    return [
      {
        title: firstAssessment
          ? `Take ${firstAssessment.title}`
          : "Take a Skill Assessment",
        subtitle: firstAssessment
          ? `${firstAssessment.difficulty} · ${firstAssessment.duration_minutes} mins`
          : "Verify your current skill levels",
        to: firstAssessment
          ? `/assessments/${firstAssessment.id}`
          : "/assessments",
        progress: assessedPercent,
        icon: Target,
        color: "bg-violet-100 text-violet-600",
      },
      {
        title: latestReport
          ? "Review Latest Skill Gap Report"
          : "Run AI Skill Gap Analysis",
        subtitle: latestReport
          ? `${latestReport.readiness_percentage}% readiness · ${latestReport.missing_skills} gaps`
          : "Compare skills with target career",
        to: latestReport
          ? `/skill-gaps/reports/${latestReport.id}`
          : "/skill-gaps",
        progress: latestReport ? Number(latestReport.readiness_percentage) : 15,
        icon: LineChart,
        color: "bg-sky-100 text-sky-600",
      },
      {
        title:
          data.savedProjects.length > 0
            ? `Saved Projects (${data.savedProjects.length})`
            : "Explore Career Paths",
        subtitle:
          data.savedProjects.length > 0
            ? "Update project milestones & progress"
            : "Discover roles aligned with your goals",
        to: data.savedProjects.length > 0 ? "/projects/saved" : "/careers",
        progress: data.savedProjects.length > 0 ? 60 : 35,
        icon: BookOpen,
        color: "bg-emerald-100 text-emerald-600",
      },
    ];
  }, [data.assessments, data.savedProjects.length, assessedPercent, latestReport]);

  const firstName = user?.full_name?.split(" ")[0] || "Learner";

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        <div className="px-2 pb-6">
          <BrandLogo to="/dashboard" size="sm" />
        </div>

        <nav className="space-y-1.5" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-violet-50 font-semibold text-violet-700"
                      : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                  }`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-slate-200/80 pt-4">
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-xs font-bold text-white">
            {firstName.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">
              {user?.full_name || "CareerOS Learner"}
            </p>
            <p className="truncate text-xs text-slate-500">
              {user?.email || ""}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-red-600"
        >
          <LogOut size={15} />
          Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f6f5fc] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200/80 bg-white lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-72 bg-white shadow-2xl">
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            >
              <X size={20} />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="min-w-0 flex-1 bg-gradient-to-br from-[#f8f7ff] via-white to-[#f0f6ff] px-5 py-6 sm:px-8 lg:px-10 lg:py-8">
        <div className="mx-auto max-w-6xl">
          {/* Top header */}
          <header className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Open navigation"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 shadow-xs lg:hidden"
              >
                <Menu size={20} />
              </button>

              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {getGreeting()}, {firstName} 👋
              </h1>
            </div>

            <Link
              to="/roadmaps/generate"
              className="hidden items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-violet-700 hover:to-indigo-700 sm:inline-flex"
            >
              <Sparkles size={14} />
              New Roadmap
            </Link>
          </header>

          {/* Roadmap Status Banner */}
          <Link
            to={activeRoadmap ? `/roadmaps/${activeRoadmap.id}` : "/roadmaps/generate"}
            className="mt-5 flex items-center justify-between gap-4 rounded-2xl border border-violet-200/80 bg-gradient-to-r from-violet-50 via-indigo-50/70 to-sky-50 px-5 py-3.5 text-sm shadow-xs transition hover:border-violet-300"
          >
            <div className="flex items-center gap-3">
              <span className="rounded-xl bg-violet-600 p-2 text-white">
                <Sparkles size={16} />
              </span>
              <p className="font-semibold text-slate-800">
                {activeRoadmap
                  ? `${activeRoadmap.title} · ${roadmapStats.percentage}% Completed`
                  : "AI Career Roadmap · Ready to personalize your learning path"}
              </p>
            </div>
            <ChevronRight size={18} className="shrink-0 text-violet-600" />
          </Link>

          {/* KPI Summary Cards */}
          <section className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-xs backdrop-blur-xl">
              <p className="text-xs font-semibold text-slate-500">
                Skills Assessed
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {loading ? "—" : `${assessedCount}/${totalSkills || 0}`}
              </p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-violet-600 transition-all"
                  style={{ width: `${assessedPercent}%` }}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-xs backdrop-blur-xl">
              <p className="text-xs font-semibold text-slate-500">
                Identified Gaps
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {loading ? "—" : identifiedGaps}
              </p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-indigo-500 transition-all"
                  style={{ width: `${gapBarPercent}%` }}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-xs backdrop-blur-xl">
              <p className="text-xs font-semibold text-slate-500">
                Next Milestone
              </p>
              <p className="mt-2 line-clamp-2 text-base font-bold text-slate-900">
                {loading ? "Loading..." : roadmapStats.nextMilestone}
              </p>
            </div>
          </section>

          {/* Main Grid: Interactive Career Roadmap + Recommended Actions */}
          <div className="mt-6 grid gap-6 xl:grid-cols-12">
            {/* Interactive Career Roadmap */}
            <section className="rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-xs backdrop-blur-xl xl:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Interactive Career Roadmap
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Identify your gaps and track your learning development
                  </p>
                </div>

                <Link
                  to="/roadmaps"
                  className="text-xs font-semibold text-violet-600 hover:text-violet-700"
                >
                  View all roadmaps →
                </Link>
              </div>

              <div className="mt-6 space-y-4">
                {timelineSteps.map((step, index) => {
                  const isDone = step.status === "done";
                  const isInProgress = step.status === "in_progress";
                  const isLast = index === timelineSteps.length - 1;

                  return (
                    <div key={step.number} className="relative flex gap-4">
                      {/* Left step number + vertical connector */}
                      <div className="flex w-7 shrink-0 flex-col items-center pt-3">
                        <span className="text-xs font-bold text-slate-400">
                          {step.number}
                        </span>
                      </div>

                      <div className="relative flex flex-col items-center pt-3">
                        <span
                          className={`z-10 flex h-6 w-6 items-center justify-center rounded-full border-2 ${
                            isDone
                              ? "border-violet-600 bg-violet-600 text-white"
                              : isInProgress
                                ? "border-violet-600 bg-violet-100 text-violet-700"
                                : "border-slate-300 bg-white text-slate-400"
                          }`}
                        >
                          {isDone ? (
                            <Check size={13} />
                          ) : isInProgress ? (
                            <span className="h-2 w-2 rounded-full bg-violet-600" />
                          ) : (
                            <Lock size={11} />
                          )}
                        </span>

                        {!isLast && (
                          <div className="mt-1 h-full w-0.5 bg-violet-200" />
                        )}
                      </div>

                      {/* Step Card */}
                      <Link
                        to={step.to}
                        className={`mb-1 flex-1 rounded-2xl border p-4 transition ${
                          isInProgress
                            ? "border-violet-200 bg-violet-50/40 hover:border-violet-300"
                            : "border-slate-200/80 bg-white hover:border-violet-200"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-sm font-bold text-slate-900">
                            {step.title}
                          </h3>
                          {getStatusBadge(step.status)}
                        </div>
                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          {step.description}
                        </p>
                      </Link>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Recommended Actions */}
            <aside className="rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-xs backdrop-blur-xl xl:col-span-4">
              <h2 className="text-lg font-bold text-slate-900">
                Recommended Actions
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Next steps based on your profile
              </p>

              <div className="mt-5 space-y-3.5">
                {recommendedActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <Link
                      key={action.title}
                      to={action.to}
                      className="block rounded-2xl border border-slate-200/80 bg-white p-4 transition hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-sm"
                    >
                      <div className="flex items-start gap-3">
                        <div className={`rounded-xl p-2 ${action.color}`}>
                          <Icon size={17} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-semibold text-slate-900">
                            {action.title}
                          </h3>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {action.subtitle}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-violet-500"
                          style={{
                            width: `${Math.min(100, Math.max(8, action.progress))}%`,
                          }}
                        />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}

