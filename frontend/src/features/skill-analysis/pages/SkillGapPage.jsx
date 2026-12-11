import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Target,
  ChevronDown,
    AlertCircle,
    RefreshCw,
} from "lucide-react";

import { getCareers } from "../../../services/careerService";
import Header from "../../../components/layout/Header";
import {
  analyzeSkillGap,
  } from "../../../services/skillGapService";

// Helper for priority colors
function getPriorityStyle(priority) {
  const p = String(priority || "").toLowerCase();
  if (p.includes("high")) return "bg-rose-100 text-rose-700";
  if (p.includes("medium")) return "bg-amber-100 text-amber-700";
  if (p.includes("low")) return "bg-blue-100 text-blue-700";
  return "bg-slate-100 text-slate-700";
}

// Helper to render the gauge chart
function ReadinessGauge({ percentage }) {
  const radius = 90;
  const circumference = Math.PI * radius; // Half circle
  const offset = circumference - (Math.min(100, Math.max(0, percentage)) / 100) * circumference;

  return (
    <div className="relative flex flex-col items-center justify-center w-full max-w-[240px] mx-auto mt-6">
      <svg viewBox="0 0 200 110" className="w-full">
        {/* Background Arc */}
        <path
          d="M 10 100 A 90 90 0 0 1 190 100"
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="14"
          strokeLinecap="round"
        />
        {/* Foreground Arc (Gradient) */}
        <defs>
          <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
        </defs>
        <path
          d="M 10 100 A 90 90 0 0 1 190 100"
          fill="none"
          stroke="url(#gaugeGradient)"
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-end pb-3">
        <span className="text-[44px] font-extrabold tracking-tight text-slate-900 leading-none">
          {percentage}%
        </span>
      </div>
    </div>
  );
}

export default function SkillGapPage() {
  const navigate = useNavigate();

  const [careers, setCareers] = useState([]);
  const [careerId, setCareerId] = useState("");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load careers initially
  useEffect(() => {
    let active = true;
    async function loadInitialData() {
      try {
        const careerData = await getCareers({ page: 1, page_size: 100 });
        if (active) {
          setCareers(careerData.items || []);
          if (careerData.items?.length > 0) {
            setCareerId(careerData.items[0].id);
          }
        }
      } catch {
        if (active) setError("Unable to load careers.");
      }
    }
    loadInitialData();
    return () => { active = false; };
  }, []);

  // Load latest report on mount if we have a careerId
  useEffect(() => {
    // In a real scenario, you might fetch the latest report for the selected career here.
    // For now, this page acts as the analysis generator.
  }, [careerId]);

  async function handleAnalyze() {
    if (!careerId) {
      setError("Please select a target career.");
      return;
    }
    setLoading(true);
    setError("");
    setReport(null);

    try {
      const result = await analyzeSkillGap(careerId);
      setReport(result);
    } catch (err) {
      setError(err.response?.data?.detail || "Skill-gap analysis failed.");
    } finally {
      setLoading(false);
    }
  }

  // Find the selected career title
  const selectedCareer = careers.find((c) => String(c.id) === String(careerId));
  const targetTitle = selectedCareer ? `${selectedCareer.title} (2027)` : "Target Role";

  return (
    <div className="min-h-screen bg-[#f4f7fb] font-sans pb-12">
      
      <main className="mx-auto max-w-[1200px] px-4 pt-8 sm:px-6">
        
        <Header
          backTo="/dashboard"
          backLabel="← Dashboard"
          eyebrow="Skill Gaps"
          title="Skill Gap Analysis"
          description="Compare your verified assessment scores against your target role requirements."
          actions={
            <div className="relative">
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
                <Target size={18} className="text-slate-500" />
                <span className="text-[14px] font-semibold text-slate-700">Target Role:</span>
                <select
                  value={careerId}
                  onChange={(e) => { setCareerId(e.target.value); setReport(null); }}
                  className="appearance-none bg-transparent pr-6 text-[14px] font-bold text-slate-900 outline-none cursor-pointer"
                >
                  {careers.map((career) => (
                    <option key={career.id} value={career.id}>{career.title} (2027)</option>
                  ))}
                </select>
                <ChevronDown size={16} className="absolute right-3 text-slate-400 pointer-events-none" />
              </div>
            </div>
          }
        />

        {/* Error State */}
        {error && (
          <div className="mb-6 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {/* Empty State - Generate Analysis */}
        {!report && !loading && (
          <div className="rounded-[24px] border border-slate-200 bg-white p-12 text-center shadow-sm max-w-2xl mx-auto mt-12">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
              <Target size={32} />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Ready to find your gaps?</h2>
            <p className="mt-2 text-slate-500 mb-6">
              We'll compare your verified skills against the requirements for <strong className="text-slate-800">{targetTitle}</strong>.
            </p>
            <button
              onClick={handleAnalyze}
              className="inline-flex items-center justify-center rounded-xl bg-[#6d28d9] px-6 py-3 font-semibold text-white transition hover:bg-[#5b21b6]"
            >
              Analyze My Skills
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <RefreshCw size={32} className="animate-spin text-violet-600 mb-4" />
            <p className="text-slate-600 font-medium">Comparing your skills with career requirements...</p>
          </div>
        )}

        {/* Report Display */}
        {report && (
          <div className="grid gap-6 lg:grid-cols-12">
            
            {/* Left Column: Overview Card */}
            <div className="lg:col-span-5 xl:col-span-4">
              <div className="rounded-[24px] border border-slate-100 bg-white p-6 sm:p-8 shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                  <h2 className="text-[18px] font-bold text-slate-900">Role Readiness Overview</h2>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">Verified</span>
                </div>

                <ReadinessGauge percentage={Number(report.readiness_percentage)} />
                
                <div className="text-center mt-2">
                  <h3 className="text-[16px] font-bold text-slate-900">Role Readiness Score</h3>
                  <p className="text-[13px] text-slate-500 mt-1">
                    Strong Match • Benchmark: {report.benchmark_percentage || 80}%
                  </p>
                </div>

                <p className="mt-6 text-center text-[13px] font-medium text-slate-700">
                  Ready to apply for {report.matching_roles_count || 14} active {selectedCareer?.title || "Engineer"} roles
                </p>

                <hr className="my-6 border-slate-100" />

                {/* Skills vs Benchmark */}
                <h3 className="text-[15px] font-bold text-slate-900 mb-4">Your Skills vs. Role Benchmark</h3>
                <div className="flex justify-end items-center gap-4 mb-4 text-[11px] font-semibold text-slate-500">
                  <div className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-violet-600"></span> Your Score</div>
                  <div className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-slate-300"></span> Role Benchmark</div>
                </div>

                <div className="space-y-4">
                  {report.gaps?.slice(0, 5).map((gap) => {
                    const current = Number(gap.current_level) || 0;
                    const required = Number(gap.required_level) || 85; // Default benchmark if missing
                    const diff = current - required;
                    
                    return (
                      <div key={gap.skill_id} className="flex items-center justify-between gap-4">
                        <span className="w-24 shrink-0 text-[13px] font-medium text-slate-700 truncate">{gap.skill_name}</span>
                        
                        <div className="flex-1 h-2 relative bg-slate-100 rounded-full">
                          {/* Benchmark marker */}
                          <div className="absolute top-0 bottom-0 w-0.5 bg-slate-300 z-10" style={{ left: `${required}%` }} />
                          {/* User score bar */}
                          <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 relative z-0" style={{ width: `${current}%` }} />
                        </div>
                        
                        <div className="w-16 text-right flex items-center justify-end gap-1">
                          <span className="text-[13px] font-bold text-slate-900">{current}%</span>
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${diff >= 0 ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}>
                            {diff > 0 ? `+${diff}%` : `${diff}%`}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            </div>

            {/* Right Column: Detailed Gaps */}
            <div className="lg:col-span-7 xl:col-span-8 space-y-6">
              
              <div className="rounded-[24px] border border-slate-100 bg-white p-6 sm:p-8 shadow-sm">
                <div className="mb-6">
                  <h2 className="text-[18px] font-bold text-slate-900">Priority Skill Gaps</h2>
                  <p className="mt-1 text-[13px] text-slate-500">Key areas requiring development to meet target role requirements</p>
                </div>

                <div className="space-y-4">
                  {report.gaps?.map((gap) => {
                    const current = Number(gap.current_level) || 0;
                    const required = Number(gap.required_level) || 85;
                    const gapValue = required - current;

                    return (
                      <div key={gap.skill_id} className="rounded-xl border border-slate-100 bg-slate-50/50 p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-3">
                            <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${getPriorityStyle(gap.priority)}`}>
                              {gap.priority || "Normal"} Priority
                            </span>
                            <h3 className="text-[15px] font-bold text-slate-900">{gap.skill_name}</h3>
                          </div>
                          <p className="text-[12px] font-medium text-slate-600">
                            Your Level: <span className="font-bold text-slate-900">{current}%</span> • 
                            Target: <span className="font-bold text-slate-900">{required}%</span> 
                            <span className="text-rose-500 ml-1">(Gap: -{gapValue}%)</span>
                          </p>
                        </div>

                        {gap.description && (
                          <p className="text-[13px] text-slate-500 mb-3">{gap.description}</p>
                        )}

                        <div className="h-2 w-full bg-slate-200/60 rounded-full relative mb-3">
                          <div className="absolute top-0 bottom-0 w-0.5 bg-slate-400 z-10" style={{ left: `${required}%` }} />
                          <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-400" style={{ width: `${current}%` }} />
                        </div>

                        {gap.recommendation && (
                          <p className="text-[12px] font-medium text-slate-700">
                            <span className="text-slate-500 font-normal">Recommended:</span> {gap.recommendation}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Action Box */}
              <div className="rounded-[20px] border border-violet-100 bg-violet-50/60 p-6 sm:px-8 sm:py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-[14px] font-medium text-slate-700 max-w-md">
                  Based on your verified gaps, a tailored roadmap can bridge these deficiencies in {report.estimated_weeks || 4} weeks.
                </p>
                <div className="flex items-center gap-3 shrink-0">
                  <button 
                    onClick={() => navigate("/roadmaps/generate", { state: { reportId: report.id } })}
                    className="rounded-xl bg-[#6d28d9] px-5 py-2.5 text-[14px] font-semibold text-white shadow-sm transition hover:bg-[#5b21b6]"
                  >
                    Generate AI Roadmap
                  </button>
                  <button 
                    onClick={() => navigate("/resources")}
                    className="rounded-xl border border-transparent px-4 py-2.5 text-[14px] font-semibold text-violet-700 hover:bg-violet-100/50 transition"
                  >
                    Explore Learning Modules
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}
      </main>
    </div>
  );
}