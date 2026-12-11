import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  Check,
  CheckCircle2,
  LineChart,
  Map,
  Play,
    Plus,
    Target,
  Zap,
} from "lucide-react";

import { useAuth } from "../../../context/useAuth";
import { getAssessments, getAssessmentHistory } from "../../../services/assessmentService";
import { getMySkills, getSkills } from "../../../services/careerService";
import { getSavedProjects } from "../../../services/projectService";
import { getRoadmaps } from "../../../services/roadmapService";
import { getSkillGapReports } from "../../../services/skillGapService";
import Header from "../../../components/layout/Header";

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function DashboardPage() {
  const { user } = useAuth();
  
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
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  const firstName = user?.full_name?.split(" ")[0] || "Learner";
  const activeRoadmap = data.roadmaps[0] || null;
  const latestReport = data.reports[0] || null;

  const submittedHistory = data.history.filter(
    (attempt) => attempt.status === "submitted"
  );
  const completedAssessments = submittedHistory.length;
  const averageScore = completedAssessments
    ? Math.round(
        submittedHistory.reduce(
          (total, attempt) => total + Number(attempt.percentage || 0),
          0
        ) / completedAssessments
      )
    : 0;

  const readiness = latestReport ? Number(latestReport.readiness_percentage) : null;
  const gapItems = Array.isArray(latestReport?.items) ? latestReport.items : [];
  
  const priorityGaps = gapItems
    .filter((item) => Number(item.gap_score) > 0)
    .sort((a, b) => Number(b.gap_score) - Number(a.gap_score))
    .slice(0, 3);
    
  const activeGapCount = priorityGaps.length;

  const roadmapTasks = activeRoadmap?.phases?.flatMap((phase) => phase.tasks || []) || [];
  const completedTasks = roadmapTasks.filter((task) => task.is_completed).length;
  const roadmapProgress = roadmapTasks.length
    ? Math.round((completedTasks / roadmapTasks.length) * 100)
    : 0;
  const currentTask = roadmapTasks.find(task => !task.is_completed);
  const upcomingTasks = roadmapTasks.filter(task => !task.is_completed && task.id !== currentTask?.id).slice(0, 2);

  // Determine the target career track name
  const trackName = latestReport?.career_name || "Target Track";
  const matchingRoles = latestReport?.matching_roles_count || 0;

  return (
    <div className="min-h-screen bg-[#f8f9fc] font-sans text-slate-900 selection:bg-violet-200">
      
      {/* Main Content Area */}
      <main className="mx-auto max-w-[1440px] px-6 py-8">
        
        <Header
          eyebrow="CareerOS Dashboard"
          title={`Welcome back, ${user?.full_name || firstName} 👋`}
          description={
            readiness !== null
              ? `${trackName} Track • ${readiness}% Role Ready • ${matchingRoles} Matching Roles`
              : "Complete an assessment to get a personalized career roadmap."
          }
          actions={
            <>
              <Link
                to="/assessments"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
              >
                <Plus size={16} />
                Take Assessment
              </Link>
              <Link
                to="/roadmaps"
                className="inline-flex items-center gap-2 rounded-xl bg-[#6d28d9] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#5b21b6]"
              >
                View Roadmap
                <ArrowRight size={16} />
              </Link>
            </>
          }
        />

        {/* KPI Cards Grid */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          
          {/* Card 1: Role Readiness */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="text-[13px] font-bold text-slate-800">Role Readiness</p>
                <h3 className="mt-1 text-2xl font-bold text-slate-900">{readiness === null ? "—" : `${readiness}%`}</h3>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 border border-violet-100">
                <Target size={22} className="text-violet-600" />
              </div>
            </div>
            <div className="mt-3 text-[12px] text-slate-500 space-y-0.5">
              {readiness !== null ? (
                <>
                  <p>{latestReport?.matched_skills || 0}/{latestReport?.total_required_skills || 0} skills met</p>
                  <p>{latestReport?.benchmark_notes || "Based on latest report"}</p>
                </>
              ) : (
                <p>Complete a skill gap analysis</p>
              )}
            </div>
            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-all" style={{ width: `${readiness || 2}%` }} />
            </div>
          </div>

          {/* Card 2: Assessments Completed */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="text-[13px] font-bold text-slate-800">Assessments Completed</p>
                <h3 className="mt-1 text-2xl font-bold text-slate-900">{completedAssessments}/{data.assessments.length || "—"}</h3>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 border border-blue-100">
                <CheckCircle2 size={22} className="text-blue-600" />
              </div>
            </div>
            <div className="mt-3 text-[12px] text-slate-500 space-y-0.5">
              <p>{completedAssessments ? `Average Score: ${averageScore}%` : "No submissions yet"}</p>
              <p>{data.assessments.length - completedAssessments > 0 ? `${data.assessments.length - completedAssessments} pending assessments` : ""}</p>
            </div>
            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-sky-400 transition-all" style={{ width: `${Math.max(2, Math.min(100, (completedAssessments / (data.assessments.length || 12)) * 100))}%` }} />
            </div>
          </div>

          {/* Card 3: Active Skill Gaps */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="text-[13px] font-bold text-slate-800">Active Skill Gaps</p>
                <h3 className="mt-1 text-2xl font-bold text-slate-900">{activeGapCount}</h3>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 border border-amber-100">
                <LineChart size={22} className="text-amber-500" />
              </div>
            </div>
            <div className="mt-3 text-[12px] text-slate-500 space-y-0.5">
              <p>{activeGapCount ? "Analyze a career to see gaps" : "Analyze a career to see gaps"}</p>
              <p>{latestReport ? `Tracking ${latestReport.total_required_skills || 0} requirements` : ""}</p>
            </div>
            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-400 transition-all" style={{ width: `${activeGapCount ? Math.min(100, (activeGapCount / (latestReport?.total_required_skills || 10)) * 100) : 2}%` }} />
            </div>
          </div>

          {/* Card 4: Saved Projects */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="text-[13px] font-bold text-slate-800">Saved Projects</p>
                <h3 className="mt-1 text-2xl font-bold text-slate-900">{data.savedProjects.length}</h3>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-100">
                <Briefcase size={22} className="text-emerald-600" />
              </div>
            </div>
            <div className="mt-3 text-[12px] text-slate-500 space-y-0.5">
              <p>{data.savedProjects.length ? "Explore and save projects" : "Explore and save projects"}</p>
              <p>{data.savedProjects.length ? `${data.savedProjects.filter(p => p.status === 'in_progress').length} In Progress` : ""}</p>
            </div>
            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-400 transition-all" style={{ width: `${Math.max(2, Math.min(100, data.savedProjects.length * 20))}%` }} />
            </div>
          </div>

        </div>

        {/* Main Layout Grid */}
        <div className="grid gap-6 lg:grid-cols-12">
          
          {/* Left Column (8 cols) */}
          <div className="space-y-6 lg:col-span-8">
            
            {/* Active Roadmap Progress */}
            <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">Active Roadmap Progress</h2>
                {activeRoadmap && (
                   <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">In Progress • {roadmapProgress}% Completed</span>
                )}
              </div>
              
              {activeRoadmap ? (
                <>
                  <div className="flex items-center justify-between text-[13px] mb-3">
                    <span className="font-semibold text-slate-700">{activeRoadmap.title}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 mb-6">
                    <div className="h-full rounded-full bg-gradient-to-r from-violet-600 to-indigo-500" style={{ width: `${roadmapProgress}%` }} />
                  </div>
                  
                  <div className="space-y-3 mb-6">
                    {/* Render completed tasks (just showing one generic if needed, but now we map actual completed tasks up to a limit) */}
                    {roadmapTasks.filter(t => t.is_completed).slice(0, 2).map(task => (
                       <div key={task.id} className="flex items-center gap-3 text-[14px] text-slate-500">
                         <Check size={16} className="text-emerald-500" />
                         <span className="line-through">{task.title} • Completed</span>
                       </div>
                    ))}

                    {/* Render current task */}
                    {currentTask && (
                      <div className="flex items-center gap-3 rounded-xl border border-violet-200 bg-violet-50 px-4 py-3 text-[14px] text-violet-900">
                        <Zap size={16} className="text-violet-600" />
                        <span className="font-semibold flex-1">{currentTask.title} • Current Task</span>
                        <Play size={16} className="text-violet-600 fill-violet-600" />
                      </div>
                    )}
                    
                    {/* Render upcoming tasks */}
                    {upcomingTasks.map(task => (
                      <div key={task.id} className="flex items-center gap-3 text-[14px] text-slate-400 pl-1">
                        <div className="h-3 w-3 rounded-full border-2 border-slate-300" />
                        <span>{task.title} • Upcoming</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <Link to={`/roadmaps/${activeRoadmap.id}`} className="inline-flex items-center gap-2 rounded-xl bg-[#7c3aed] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#6d28d9]">
                      Continue Learning
                      <ArrowRight size={16} />
                    </Link>
                    <Link to="/roadmaps" className="text-sm font-semibold text-violet-600 hover:text-violet-700">
                      View Full Roadmap
                    </Link>
                  </div>
                </>
              ) : (
                /* Empty State */
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-10 text-center flex flex-col items-center justify-center">
                  <h3 className="text-[15px] font-bold text-slate-900">No roadmap yet</h3>
                  <p className="mt-1 text-[13px] text-slate-500 max-w-sm">
                    Generate a personalized plan from your latest skill gap report.
                  </p>
                  <Link to="/roadmaps/generate" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#7c3aed] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#6d28d9]">
                    Generate roadmap
                    <ArrowRight size={16} />
                  </Link>
                </div>
              )}
            </section>

            {/* Recent Assessments */}
            <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">Recent Assessments</h2>
                <Link to="/assessments" className="text-sm font-semibold text-slate-500 hover:text-violet-600 transition">
                  View All
                </Link>
              </div>

              {submittedHistory.length > 0 ? (
                <div className="space-y-4">
                   {submittedHistory.slice(0, 3).map((attempt) => (
                     <div key={attempt.attempt_id} className="flex justify-between border-b border-slate-100 pb-3 last:border-0">
                       <div>
                         <p className="font-semibold text-sm">{attempt.assessment_title || "Assessment"}</p>
                         <p className="text-xs text-slate-500 mt-1">{formatDate(attempt.submitted_at)}</p>
                       </div>
                       <div className="text-right">
                         <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700">{Number(attempt.percentage || 0)}% Passed</span>
                         <Link to={`/assessments/results/${attempt.attempt_id}`} className="block text-xs text-violet-600 mt-1 font-semibold hover:underline">View Results</Link>
                       </div>
                     </div>
                   ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-8 text-center">
                  <p className="text-sm text-slate-500">No assessments yet. Start with a short skill quiz.</p>
                </div>
              )}
            </section>

          </div>

          {/* Right Column (4 cols) */}
          <div className="space-y-6 lg:col-span-4">
            
            {/* Top Priority Skill Gaps */}
            <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">Top Priority Skill Gaps</h2>
                <Link to="/skill-gaps" className="text-[13px] font-semibold text-slate-500 hover:text-violet-600 transition">
                  Details
                </Link>
              </div>

              {priorityGaps.length > 0 ? (
                <div className="space-y-5">
                  {priorityGaps.map((item) => (
                    <div key={item.skill_id}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[14px] font-bold text-slate-900">{item.skill_name}</span>
                        <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                          item.priority === 'High' ? 'border-rose-200 bg-rose-50 text-rose-600' :
                          item.priority === 'Medium' ? 'border-amber-200 bg-amber-50 text-amber-600' :
                          'border-blue-200 bg-blue-50 text-blue-600'
                        }`}>
                          {item.priority || "Normal"} Priority
                        </span>
                      </div>
                      <p className="text-[12px] text-slate-500 mb-2">-{item.gap_score}% Gap ({item.current_level}% vs {item.required_level}% target)</p>
                      <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full bg-violet-500 rounded-l-full" style={{ width: `${item.current_level}%` }} />
                        <div className="h-full bg-blue-400 rounded-r-full" style={{ width: `${item.gap_score}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                /* Empty State */
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-8 text-center flex flex-col items-center">
                  <p className="text-sm text-slate-500 mb-5 leading-relaxed">
                    Run a skill gap analysis to see priority gaps.
                  </p>
                  <Link to="/skill-gaps" className="inline-flex w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800">
                    Analyze skills
                  </Link>
                </div>
              )}
            </section>

            {/* Recommended Next Action / Next Steps */}
            <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-4">
                {data.savedProjects.length > 0 ? "Recommended Next Action" : "Next Steps"}
              </h2>
              
              {data.savedProjects.length > 0 ? (
                /* Populated State */
                <div className="rounded-xl border border-violet-100 bg-violet-50/40 p-5">
                  <span className="inline-block rounded-full bg-violet-100 px-2.5 py-1 text-[11px] font-bold text-violet-700 mb-3">
                    {data.savedProjects[0].phase_name || "Next Project"}
                  </span>
                  <h3 className="text-[15px] font-bold text-slate-900 leading-tight mb-2">
                    {data.savedProjects[0].title}
                  </h3>
                  <p className="text-[13px] text-slate-600 leading-relaxed mb-4">
                    {data.savedProjects[0].description || "Continue building your portfolio project."}
                  </p>
                  
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 font-medium mb-5">
                    {data.savedProjects[0].estimated_hours && <span>Est. {data.savedProjects[0].estimated_hours} hrs</span>}
                    {data.savedProjects[0].xp_reward && <><span>•</span><span>+{data.savedProjects[0].xp_reward} XP</span></>}
                    {data.savedProjects[0].tech_stack && <><span>•</span><span>{data.savedProjects[0].tech_stack}</span></>}
                  </div>
                  
                  <Link to={`/projects/${data.savedProjects[0].id}`} className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#6d28d9] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5b21b6]">
                    Resume Project
                    <ArrowRight size={16} />
                  </Link>
                </div>
              ) : (
                /* Empty State */
                <div className="space-y-3">
                   <p className="text-sm text-slate-500 mb-4">Keep your learning loop moving</p>
                   
                   <Link to="/assessments" className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-medium text-slate-700 transition hover:border-violet-300 hover:text-violet-700">
                      <span className="flex items-center gap-3">
                        <Target size={18} className="text-[#7c3aed]" />
                        Take a skill assessment
                      </span>
                      <ArrowRight size={16} className="text-slate-400" />
                   </Link>
                   
                   <Link to="/skill-gaps" className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-medium text-slate-700 transition hover:border-violet-300 hover:text-violet-700">
                      <span className="flex items-center gap-3">
                        <LineChart size={18} className="text-[#7c3aed]" />
                        Review skill gaps
                      </span>
                      <ArrowRight size={16} className="text-slate-400" />
                   </Link>
                   
                   <Link to="/roadmaps/generate" className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-medium text-slate-700 transition hover:border-violet-300 hover:text-violet-700">
                      <span className="flex items-center gap-3">
                        <Map size={18} className="text-[#7c3aed]" />
                        Generate a roadmap
                      </span>
                      <ArrowRight size={16} className="text-slate-400" />
                   </Link>
                </div>
              )}
            </section>

          </div>
        </div>
      </main>
    </div>
  );
}