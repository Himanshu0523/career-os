
import { useLocation, useNavigate } from "react-router-dom";
import BrandLogo from "../../../components/common/BrandLogo";
import {
  Trophy,
  Target,
  CheckCircle2,
  XCircle,
  Clock,
  CalendarDays,
  ArrowRight,
  LayoutDashboard,
  RotateCcw,
  ClipboardCheck,
} from "lucide-react";

export default function AssessmentResultPage() {
  const { state } = useLocation();
  const navigate = useNavigate();

  const result = state?.result;
  const assessment = state?.assessment;
  const questions = state?.questions || [];
  const flaggedQuestions = state?.flaggedQuestions || [];

  if (!result) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <ClipboardCheck className="mx-auto mb-4 text-slate-400" size={42} />

          <h1 className="text-2xl font-bold text-slate-900">
            Result unavailable
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Your assessment result is not available in this session.
            Please return to the assessment section.
          </p>

          <button
            onClick={() => navigate("/assessments")}
            className="mt-6 rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white hover:bg-violet-700"
          >
            Back to assessments
          </button>
        </div>
      </main>
    );
  }

  const percentage = Number(result.percentage || 0);
  const correctAnswers = Number(result.correct_answers || 0);
  const totalQuestions = Number(result.total_questions || 0);
  const incorrectAnswers = Math.max(0, totalQuestions - correctAnswers);
  const score = Number(result.score || 0);
  const totalMarks = Number(result.total_marks || 0);

  const formattedDate = result.submitted_at
    ? new Date(result.submitted_at).toLocaleString()
    : "Not available";

  const circumference = 2 * Math.PI * 54;
  const progressOffset =
    circumference - (Math.min(100, Math.max(0, percentage)) / 100) * circumference;

  function openReview() {
    navigate("/assessments/review", {
      state: {
        result,
        assessment,
        questions,
        flaggedQuestions,
      },
    });
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-violet-100/60 via-slate-50 to-blue-50 pb-14 font-sans">

      {/* Navigation */}
      <header className="border-b border-white/70 bg-white/85 shadow-sm backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <BrandLogo size="sm" />

          <button
            onClick={() => navigate("/assessments")}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <LayoutDashboard size={16} />
            Assessments
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">

        {/* Heading */}
        <section className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
            <Trophy size={32} />
          </div>

          <p className="text-sm font-bold uppercase tracking-[0.2em] text-violet-600">
            Assessment completed
          </p>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Your Performance Report
          </h1>

          <p className="mt-3 text-slate-500">
            {assessment?.title || "Assessment Result"}
          </p>

          <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
            <CheckCircle2 size={14} />
            Successfully submitted
          </div>
        </section>

        {/* Main Score */}
        <section className="overflow-hidden rounded-3xl border border-white/80 bg-white p-6 shadow-lg shadow-slate-200/50 sm:p-9">
          <div className="grid items-center gap-8 md:grid-cols-2">

            <div className="text-center md:text-left">
              <p className="text-sm font-semibold text-slate-500">
                Your overall score
              </p>

              <h2 className="mt-3 text-5xl font-extrabold tracking-tight text-slate-900 sm:text-6xl">
                {percentage.toFixed(1)}
                <span className="text-3xl text-violet-600">%</span>
              </h2>

              <p className="mt-4 text-sm text-slate-500">
                You scored{" "}
                <strong className="text-slate-900">
                  {score} / {totalMarks}
                </strong>{" "}
                marks.
              </p>

              <p className="mt-2 text-xs text-slate-400">
                Submitted: {formattedDate}
              </p>
            </div>

            <div className="flex justify-center">
              <div className="relative h-44 w-44">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120">
                  <circle
                    cx="60"
                    cy="60"
                    r="54"
                    stroke="currentColor"
                    strokeWidth="10"
                    fill="none"
                    className="text-slate-100"
                  />

                  <circle
                    cx="60"
                    cy="60"
                    r="54"
                    stroke="currentColor"
                    strokeWidth="10"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={progressOffset}
                    className="text-violet-600 transition-all duration-1000"
                  />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <Target size={23} className="text-violet-600" />
                  <span className="mt-1 text-3xl font-extrabold text-slate-900">
                    {percentage.toFixed(0)}%
                  </span>
                  <span className="text-xs text-slate-400">Score</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Performance Statistics */}
        <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <div className="rounded-2xl border border-white bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">
                Total Questions
              </span>
              <Target className="text-blue-500" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {totalQuestions}
            </p>
          </div>

          <div className="rounded-2xl border border-white bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">
                Correct Answers
              </span>
              <CheckCircle2 className="text-emerald-500" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold text-emerald-600">
              {correctAnswers}
            </p>
          </div>

          <div className="rounded-2xl border border-white bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">
                Incorrect / Unanswered
              </span>
              <XCircle className="text-red-500" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold text-red-600">
              {incorrectAnswers}
            </p>
          </div>

          <div className="rounded-2xl border border-white bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">
                Flagged Questions
              </span>
              <ClipboardCheck className="text-orange-500" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {flaggedQuestions.length}
            </p>
          </div>
        </section>

        {/* Answer Summary */}
        <section className="mt-6 rounded-2xl border border-white bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            Answer Summary
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Your answer distribution in this assessment.
          </p>

          <div className="mt-6 space-y-5">

            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-medium text-slate-700">Correct</span>
                <span className="font-bold text-emerald-600">
                  {correctAnswers}
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-500"
                  style={{
                    width: `${totalQuestions ? (correctAnswers / totalQuestions) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-medium text-slate-700">
                  Incorrect / Unanswered
                </span>
                <span className="font-bold text-red-600">
                  {incorrectAnswers}
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-red-500"
                  style={{
                    width: `${totalQuestions ? (incorrectAnswers / totalQuestions) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>

          </div>
        </section>

        {/* Assessment Information */}
        <section className="mt-6 rounded-2xl border border-white bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            Submission Details
          </h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">

            <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
              <CalendarDays className="shrink-0 text-violet-600" size={21} />
              <div>
                <p className="text-xs text-slate-400">Submission date</p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {formattedDate}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
              <Clock className="shrink-0 text-violet-600" size={21} />
              <div>
                <p className="text-xs text-slate-400">Assessment difficulty</p>
                <p className="mt-1 text-sm font-semibold capitalize text-slate-800">
                  {assessment?.difficulty || "Not available"}
                </p>
              </div>
            </div>

          </div>
        </section>

        {/* Actions */}
        <section className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            onClick={openReview}
            className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-7 py-3.5 font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:-translate-y-0.5 hover:shadow-xl"
          >
            Review Answers
            <ArrowRight size={18} />
          </button>

          <button
            onClick={() => navigate("/assessments")}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-7 py-3.5 font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <RotateCcw size={17} />
            Back to Assessments
          </button>
        </section>

        <p className="mt-8 text-center text-xs text-slate-400">
          Your performance is calculated from your submitted assessment answers.
        </p>

      </div>
    </main>
  );
}
