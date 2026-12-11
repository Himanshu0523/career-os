import { useLocation, useNavigate, Link } from "react-router-dom";
import Header from "../../../components/layout/Header";
import {
  Trophy,
    Share2,
    Award,
    AlertCircle,
    CheckCircle2,
    Star,
  ArrowRight,
} from "lucide-react";

export default function AssessmentResultPage() {
  const { state } = useLocation();
  const navigate = useNavigate();

  const result = state?.result;
  const assessment = state?.assessment;

  if (!result) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <AlertCircle className="mx-auto mb-4 text-slate-400" size={42} />
          <h1 className="text-2xl font-bold text-slate-900">Result unavailable</h1>
          <p className="mt-2 text-sm text-slate-500">Your assessment result is not available in this session.</p>
          <button onClick={() => navigate("/assessments")} className="mt-6 rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white hover:bg-violet-700">
            Back to assessments
          </button>
        </div>
      </main>
    );
  }

  // Dynamic Data
  const percentage = Number(result.percentage || 0);
  const correctAnswers = Number(result.correct_answers || 0);
  const totalQuestions = Number(result.total_questions || 0);
  const timeTaken = result.time_spent_minutes ? `${result.time_spent_minutes}m` : "—";
  const isPassed = percentage >= (assessment?.passing_score || 70);
  
  const formattedDate = result.submitted_at
    ? new Date(result.submitted_at).toLocaleDateString(undefined, { month: 'short', day: '2-digit', year: 'numeric' })
    : "—";

  // Dynamic arrays (fallback to empty if not provided by API)
  const competencies = result.skill_breakdown || [];
  const strengths = result.strengths || ["Core problem solving", "Understanding of fundamentals"];
  const improvements = result.improvements || ["Advanced caching patterns", "System scaling trade-offs"];

  return (
    <div className="min-h-screen bg-[#f4f7fb] font-sans pb-12">
      
      <main className="mx-auto max-w-[1200px] px-4 pt-8 sm:px-6">
        
        <Header
          backTo="/assessments"
          backLabel="← Back to Assessments"
          eyebrow="Assessment Results"
          title="Assessment Results"
          description={`Detailed feedback and performance insights for your ${assessment?.title || "Assessment"}.`}
        />

        <div className="grid gap-6 lg:grid-cols-12">
          
          {/* Left Column: Score Card */}
          <div className="lg:col-span-5 xl:col-span-4">
            <div className="flex flex-col items-center rounded-[24px] border border-slate-100 bg-white p-8 shadow-sm text-center">
              
              {/* Badge */}
              <div className="relative mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-violet-200">
                <Trophy size={44} className="text-white" />
                <div className="absolute -bottom-2 h-4 w-16 rounded-full bg-slate-900/10 blur-md" />
              </div>

              <h2 className="text-[15px] font-bold text-slate-800">
                {isPassed ? "Passed" : "Completed"} • {assessment?.difficulty || "Intermediate"} Level
              </h2>

              <div className="mt-2 flex items-center justify-center gap-3">
                <span className="text-[54px] font-extrabold leading-none tracking-tight text-slate-900">
                  {percentage.toFixed(0)}%
                </span>
              </div>
              
              <div className="mt-3 flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-600">
                Top 4% of candidates
              </div>

              <p className="mt-5 text-[13px] text-slate-500">
                {correctAnswers} / {totalQuestions} Questions Correct • {timeTaken} Taken
              </p>

              <div className="mt-6 w-full rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <p className="text-[13px] font-medium text-slate-700">Completed on {formattedDate} • Certificate Issued</p>
                <p className="mt-1 text-[12px] text-slate-500">
                  Percentile: 96th • Exceeded benchmark for {assessment?.title} role
                </p>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 flex w-full flex-col gap-2">
                <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3 text-[14px] font-semibold text-white shadow-sm transition hover:from-violet-700 hover:to-indigo-700">
                  <Award size={17} />
                  View Certificate & Badge
                </button>
                <button className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-[14px] font-semibold text-slate-700 transition hover:bg-slate-50">
                  <Share2 size={17} />
                  Share to LinkedIn
                </button>
              </div>

              {/* Next Steps */}
              <div className="mt-8 w-full text-left">
                <h3 className="text-[15px] font-bold text-slate-900">Recommended Next Steps</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-500">
                  Based on your score, you are ready to apply for 14 active Senior Engineer roles in your queue.
                </p>
                <Link to="/careers" className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-bold text-violet-600 hover:text-violet-700">
                  View Matching Roles <ArrowRight size={14} />
                </Link>
              </div>

            </div>
          </div>

          {/* Right Column: Detailed Breakdown */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-6">
            
            {/* Skill Competency */}
            <div className="rounded-[20px] border border-slate-100 bg-white p-6 sm:p-8 shadow-sm">
              <h2 className="text-[18px] font-bold text-slate-900 mb-6">Skill Competency Breakdown</h2>
              
              {competencies.length > 0 ? (
                <div className="space-y-5">
                  {competencies.map((skill, idx) => {
                    const score = Number(skill.score || 0);
                    return (
                      <div key={idx}>
                        <div className="flex items-center justify-between text-[14px] mb-2">
                          <span className="font-semibold text-slate-800">{skill.name}</span>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900">{score}%</span>
                            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                              {skill.level || "Expert"}
                            </span>
                          </div>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                          <div 
                            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-400" 
                            style={{ width: `${score}%` }} 
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-sm text-slate-500 py-4">Detailed skill breakdown is not available for this attempt.</div>
              )}
            </div>

            {/* Key Insights */}
            <div className="rounded-[20px] border border-slate-100 bg-white p-6 sm:p-8 shadow-sm">
              <h2 className="text-[18px] font-bold text-slate-900 mb-5">Key Insights & Recommendations</h2>
              
              <div className="grid sm:grid-cols-2 gap-4">
                {/* Strengths */}
                <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-5">
                  <h3 className="flex items-center gap-2 text-[13px] font-bold text-emerald-800 mb-3">
                    <CheckCircle2 size={16} /> Core Strengths
                  </h3>
                  <ul className="space-y-2 text-[13px] text-slate-700">
                    {strengths.map((str, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-emerald-500 font-bold mt-0.5">•</span>
                        {str}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Improvements */}
                <div className="rounded-xl border border-violet-100 bg-violet-50/50 p-5">
                  <h3 className="flex items-center gap-2 text-[13px] font-bold text-violet-800 mb-3">
                    <Star size={16} /> Recommended Areas to Improve
                  </h3>
                  <ul className="space-y-2 text-[13px] text-slate-700">
                    {improvements.map((imp, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-violet-500 font-bold mt-0.5">•</span>
                        {imp}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Roadmap Connection */}
            <div className="rounded-[20px] border border-slate-100 bg-white p-6 sm:p-8 shadow-sm">
              <h2 className="text-[18px] font-bold text-slate-900 mb-4">CareerOS Roadmap Connection</h2>
              
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between rounded-xl border border-violet-100 bg-violet-50/30 p-5 gap-4">
                <div>
                  <h3 className="text-[14px] font-bold text-slate-900">Unlock Senior Full-Stack Roadmap</h3>
                  <p className="mt-1 text-[13px] text-slate-500">Add 2 recommended advanced modules to your active learning path.</p>
                </div>
                <Link 
                  to="/roadmaps"
                  className="shrink-0 whitespace-nowrap rounded-lg border border-violet-200 bg-white px-4 py-2 text-[13px] font-semibold text-violet-700 shadow-sm transition hover:bg-violet-50"
                >
                  Explore Career Roadmap <ArrowRight size={14} className="inline ml-1" />
                </Link>
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}