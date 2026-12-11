import { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  ListChecks,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Code2,
  LoaderCircle,
} from "lucide-react";
import {
  getAssessments,
  startAssessment,
} from "../../../services/assessmentService";

export default function PreStartAssessment() {
  const { assessmentId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [assessment, setAssessment] = useState(
    location.state?.assessment || null
  );
  const [loading, setLoading] = useState(!location.state?.assessment);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (assessment) return;

    let active = true;

    async function loadAssessment() {
      try {
        const assessments = await getAssessments();
        const selected = assessments.find(
          (item) => String(item.id) === String(assessmentId)
        );

        if (!active) return;

        if (!selected) {
          setError("Assessment not found or no longer available.");
          return;
        }

        setAssessment(selected);
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.detail || "Unable to load assessment details."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAssessment();

    return () => {
      active = false;
    };
  }, [assessmentId, assessment]);

  async function handleStart() {
    if (!assessment || starting) return;

    setStarting(true);
    setError("");

    try {
      const attempt = await startAssessment(assessment.id);
      navigate(`/assessments/${assessment.id}/take`, {
        state: {
          attempt,
          assessment: attempt.assessment || assessment,
          questions: attempt.questions || [],
          flaggedQuestions: [],
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to start this assessment. Please try again."
      );
    } finally {
      setStarting(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-sm font-medium text-slate-600 shadow-sm">
          <LoaderCircle className="h-4 w-4 animate-spin text-violet-600" />
          Loading assessment instructions...
        </div>
      </main>
    );
  }

  if (error || !assessment) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 text-center">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <AlertCircle size={42} className="mx-auto text-rose-500" />
          <p className="mt-4 text-rose-600">{error || "Assessment not found."}</p>
          <button
            onClick={() => navigate("/assessments")}
            className="mt-6 rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white transition hover:bg-violet-700"
          >
            Back to assessments
          </button>
        </div>
      </main>
    );
  }

  // Fallbacks for dynamic fields that might not be in the API yet
  const difficulty = assessment.difficulty || "Intermediate";
  const duration = assessment.duration_minutes || 60;
  const questionCount = assessment.question_count || assessment.questions_count || 30;
  const passingScore = assessment.passing_score || 70;
  const attempts = assessment.max_attempts || 1;
  
  // If the API provides topics/skills, use them. Otherwise fallback to a generic list based on the track.
  const topics = assessment.skills || assessment.topics || ["Core Concepts", "Problem Solving", "Best Practices"];

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20">
      
      <main className="mx-auto max-w-6xl px-4 sm:px-6 pt-8">
        
        {/* Back Link */}
        <button
          onClick={() => navigate("/assessments")}
          className="mb-6 flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900 transition"
        >
          <ArrowLeft size={16} />
          Back to Assessments
        </button>

        {/* Header Section */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-8">
          <div className="flex items-start gap-5">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[20px] border-2 border-violet-100 bg-white shadow-sm">
              <Code2 size={36} className="text-violet-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                {assessment.title}
              </h1>
              <p className="mt-1 text-[15px] text-slate-500">
                Assessment Instructions & Pre-Start Guidelines
              </p>
              
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <span className="rounded-full border border-violet-200 bg-white px-3 py-1 text-[12px] font-semibold text-violet-700 capitalize">
                  {difficulty}
                </span>
                <span className="flex items-center gap-1.5 text-[13px] font-medium text-slate-600">
                  <Clock size={16} className="text-slate-400" /> {duration} mins
                </span>
                <span className="flex items-center gap-1.5 text-[13px] font-medium text-slate-600">
                  <ListChecks size={16} className="text-slate-400" /> {questionCount} Questions
                </span>
                <span className="flex items-center gap-1.5 text-[13px] font-medium text-emerald-600">
                  <CheckCircle2 size={16} /> Auto-Save Enabled
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Two Column Layout */}
        <div className="grid gap-6 lg:grid-cols-12">
          
          {/* Left Column (Content) */}
          <div className="lg:col-span-8 space-y-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900 mb-3">About this Assessment</h2>
              <p className="text-[15px] leading-relaxed text-slate-600">
                {assessment.description || "This assessment is designed to evaluate your practical capabilities and ensure you are ready for the next step in your career journey."}
              </p>

              <h3 className="text-[17px] font-bold text-slate-900 mt-8 mb-3">Topics Covered</h3>
              <div className="flex flex-wrap gap-2">
                {topics.map((topic, i) => (
                  <span key={i} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[13px] font-medium text-slate-700">
                    {topic}
                  </span>
                ))}
              </div>

              <h3 className="text-[17px] font-bold text-slate-900 mt-8 mb-4">Assessment Guidelines & Rules</h3>
              
              <div className="space-y-6">
                {/* Rule 1 */}
                <div className="flex gap-4">
                  <Clock size={20} className="shrink-0 text-slate-400 mt-0.5" />
                  <div>
                    <h4 className="text-[15px] font-bold text-slate-900">{duration}-Minute Timed Session</h4>
                    <p className="mt-1 text-[14px] text-slate-500">The timer starts immediately when you click start and cannot be paused.</p>
                  </div>
                </div>
                
                {/* Rule 2 */}
                <div className="flex gap-4">
                  <ShieldCheck size={20} className="shrink-0 text-slate-400 mt-0.5" />
                  <div>
                    <h4 className="text-[15px] font-bold text-slate-900">Auto-Save Enabled</h4>
                    <p className="mt-1 text-[14px] text-slate-500">Your progress and answers are saved automatically in real-time.</p>
                  </div>
                </div>

                {/* Rule 3 */}
                <div className="flex gap-4">
                  <AlertCircle size={20} className="shrink-0 text-slate-400 mt-0.5" />
                  <div>
                    <h4 className="text-[15px] font-bold text-slate-900">Automatic Submission</h4>
                    <p className="mt-1 text-[14px] text-slate-500">When the timer reaches 00:00, the assessment will automatically submit.</p>
                  </div>
                </div>

                {/* Rule 4 */}
                <div className="flex gap-4">
                  <ListChecks size={20} className="shrink-0 text-slate-400 mt-0.5" />
                  <div>
                    <h4 className="text-[15px] font-bold text-slate-900">Browser Integrity</h4>
                    <p className="mt-1 text-[14px] text-slate-500">Avoid refreshing the page, closing the tab, or switching windows. Tab switching may invalidate your session.</p>
                  </div>
                </div>

                {/* Rule 5 */}
                <div className="flex gap-4">
                  <CheckCircle2 size={20} className="shrink-0 text-slate-400 mt-0.5" />
                  <div>
                    <h4 className="text-[15px] font-bold text-slate-900">Question Format</h4>
                    <p className="mt-1 text-[14px] text-slate-500">{questionCount} questions comprising multiple-choice, code analysis, and scenario-based technical questions.</p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column (Sidebar) */}
          <div className="lg:col-span-4 space-y-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-5">Assessment Summary</h2>
              
              <div className="space-y-3.5 text-[14px]">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Duration:</span>
                  <span className="font-semibold text-slate-900">{duration} Minutes</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Total Questions:</span>
                  <span className="font-semibold text-slate-900">{questionCount} Questions</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Passing Score:</span>
                  <span className="font-semibold text-slate-900">{passingScore}% recommended</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Attempts:</span>
                  <span className="font-semibold text-slate-900">{attempts} Attempt Allowed</span>
                </div>
              </div>

              <hr className="my-6 border-slate-100" />

              <h2 className="text-lg font-bold text-slate-900 mb-4">Readiness Checklist</h2>
              <ul className="space-y-3 text-[14px] text-slate-700">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 size={18} className="shrink-0 text-emerald-500 mt-0.5" />
                  <span>Stable internet connection verified</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 size={18} className="shrink-0 text-emerald-500 mt-0.5" />
                  <span>Desktop or laptop device recommended</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 size={18} className="shrink-0 text-emerald-500 mt-0.5" />
                  <span>Quiet, uninterrupted environment</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 size={18} className="shrink-0 text-emerald-500 mt-0.5" />
                  <span>Camera & microphone not required</span>
                </li>
              </ul>

              <p className="mt-5 text-[13px] leading-relaxed text-slate-500">
                By starting, you agree to the assessment honor code. Once started, the timer cannot be paused.
              </p>

              {error && (
                <div className="mt-4 rounded-lg bg-rose-50 p-3 text-[13px] font-medium text-rose-600">
                  {error}
                </div>
              )}

              <div className="mt-6 space-y-3">
                <button
                  onClick={handleStart}
                  disabled={starting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3 text-[15px] font-semibold text-white shadow-sm transition hover:from-violet-700 hover:to-indigo-700 disabled:opacity-60"
                >
                  {starting ? (
                    <>
                      <LoaderCircle size={18} className="animate-spin" />
                      Starting...
                    </>
                  ) : (
                    <>
                      Start Assessment Now
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>
                
                <button
                  onClick={() => navigate("/assessments")}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-[15px] font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}