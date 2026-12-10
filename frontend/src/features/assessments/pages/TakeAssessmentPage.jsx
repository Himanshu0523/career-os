import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  startAssessment,
  saveAssessmentAnswer,
  submitAssessment,
} from "../../../services/assessmentService";
import BrandLogo from "../../../components/common/BrandLogo";
import {
  Clock,
  Check,
  Flag,
  ArrowLeft,
  ArrowRight,
  LayoutGrid,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";

export default function TakeAssessmentPage() {
  const { assessmentId } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [answers, setAnswers] = useState({});
  const [flaggedQuestions, setFlaggedQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [remainingSeconds, setRemainingSeconds] = useState(null);

  const autoSubmitStartedRef = useRef(false);
  const submissionInProgressRef = useRef(false);
  const handleSubmitRef = useRef(null);
  const pendingSavesRef = useRef(new Map());

  // Start assessment
  useEffect(() => {
    let active = true;

    startAssessment(assessmentId)
      .then((result) => {
        if (active) setData(result);
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.detail || "Unable to start assessment."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [assessmentId]);

  // Save selected answer
  function selectAnswer(questionId, option) {
    setAnswers((previous) => ({
      ...previous,
      [questionId]: option,
    }));

    if (!data?.attempt_id) return;

    const previousSave =
      pendingSavesRef.current.get(questionId) || Promise.resolve();

    const savePromise = previousSave
      .catch(() => {})
      .then(() =>
        saveAssessmentAnswer(data.attempt_id, questionId, option)
      );

    pendingSavesRef.current.set(questionId, savePromise);

    savePromise
      .then(() => {
        if (pendingSavesRef.current.get(questionId) === savePromise) {
          pendingSavesRef.current.delete(questionId);
        }
      })
      .catch((err) => {
        setError(
          err.response?.data?.detail ||
            "Unable to save your answer. Please try again."
        );
      });
  }

  // Submit assessment
  async function handleSubmit({ auto = false } = {}) {
    if (!data || submissionInProgressRef.current) return;

    submissionInProgressRef.current = true;
    setSubmitting(true);
    setError("");

    try {
      const pendingSaves = [...pendingSavesRef.current.values()];

      if (auto) {
        await Promise.all(
          pendingSaves.map((promise) => promise.catch(() => {}))
        );
      } else {
        await Promise.all(pendingSaves);
      }

      const result = await submitAssessment(data.attempt_id, []);

      // UPDATED NAVIGATION PAYLOAD
      navigate("/assessments/result", {
        state: {
          result,
          assessment: data.assessment,
          questions: data.questions,
          flaggedQuestions,
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.detail || "Submission failed. Please retry."
      );
    } finally {
      submissionInProgressRef.current = false;
      setSubmitting(false);
    }
  }

  useEffect(() => {
    handleSubmitRef.current = handleSubmit;
  });

  // Server-controlled countdown
  useEffect(() => {
    if (!data?.expires_at) return;

    function updateCountdown() {
      const deadline = new Date(data.expires_at).getTime();

      const seconds = Math.max(
        0,
        Math.ceil((deadline - Date.now()) / 1000)
      );

      setRemainingSeconds(seconds);

      if (seconds === 0 && !autoSubmitStartedRef.current) {
        autoSubmitStartedRef.current = true;
        handleSubmitRef.current?.({ auto: true });
      }
    }

    updateCountdown();

    const timer = setInterval(updateCountdown, 1000);

    return () => clearInterval(timer);
  }, [data]);

  // Flag / unflag question
  function toggleFlag(questionId) {
    setFlaggedQuestions((previous) =>
      previous.includes(questionId)
        ? previous.filter((id) => id !== questionId)
        : [...previous, questionId]
    );
  }

  // Loading
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex items-center gap-3 text-slate-600">
          <LoaderCircle className="animate-spin" />
          Loading assessment...
        </div>
      </main>
    );
  }

  // Error
  if (error && !data) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="max-w-md rounded-2xl border border-red-200 bg-white p-8 text-center">
          <AlertCircle className="mx-auto mb-4 text-red-500" size={36} />
          <p className="text-red-600">{error}</p>
          <button
            onClick={() => navigate("/assessments")}
            className="mt-5 rounded-lg bg-violet-600 px-5 py-2 text-white"
          >
            Back to assessments
          </button>
        </div>
      </main>
    );
  }

  if (!data) return null;

  const questions = data.questions || [];
  const totalQuestions = questions.length;
  const currentQuestion = questions[currentIndex];

  if (!currentQuestion) return null;

  const answeredCount = Object.keys(answers).length;
  const unansweredCount = totalQuestions - answeredCount;
  const progress =
    totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0;

  const isFlagged = flaggedQuestions.includes(currentQuestion.id);
  const isAnswered = Boolean(answers[currentQuestion.id]);

  const isWarning = remainingSeconds !== null && remainingSeconds <= 60;

  const formattedTime =
    remainingSeconds === null
      ? "--:--"
      : `${String(Math.floor(remainingSeconds / 60)).padStart(2, "0")}:${String(
          remainingSeconds % 60
        ).padStart(2, "0")}`;

  function getQuestionStatus(question) {
    if (question.id === currentQuestion.id) return "current";
    if (flaggedQuestions.includes(question.id)) return "flagged";
    if (answers[question.id]) return "answered";
    return "unanswered";
  }

  function goToQuestion(index) {
    if (index >= 0 && index < totalQuestions) {
      setCurrentIndex(index);
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-fuchsia-50/60 via-slate-50 to-blue-50 pb-12 font-sans">

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-white/70 bg-white/90 shadow-sm backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">

          <div className="flex min-w-0 items-center gap-4">
            <BrandLogo size="sm" />

            <div className="hidden h-7 w-px bg-slate-200 sm:block" />

            <h1 className="hidden max-w-xs truncate text-sm font-semibold text-slate-700 sm:block">
              {data.assessment.title}
            </h1>

            <div className="hidden items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1 sm:flex">
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              <span className="text-xs font-semibold text-emerald-700">
                Auto-save enabled
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">

            <div
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${
                isWarning
                  ? "border-red-200 bg-red-50 text-red-600"
                  : "border-indigo-100 bg-indigo-50 text-indigo-600"
              }`}
            >
              <Clock size={19} />
              <span className="font-mono text-lg font-bold tabular-nums">
                {formattedTime}
              </span>
            </div>

            <button
              onClick={() => handleSubmit()}
              disabled={submitting}
              className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-violet-500/20 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Submitting..." : "Submit"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-7 sm:px-6">

        {/* Progress */}
        <section className="mb-6 rounded-2xl border border-white/70 bg-white/80 p-5 shadow-sm backdrop-blur-md">

          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-bold text-slate-800">
              {answeredCount} of {totalQuestions} questions answered
            </span>

            <span className="text-sm font-medium text-slate-500">
              {Math.round(progress)}% completed · {unansweredCount} remaining
            </span>
          </div>

          <div className="h-2.5 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-600 to-blue-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </section>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">

          {/* Question Panel */}
          <section className="flex flex-col overflow-hidden rounded-2xl border border-white/70 bg-white/85 shadow-sm backdrop-blur-md lg:col-span-8">

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-6">

              <h2 className="text-xl font-bold text-slate-900">
                Question {currentIndex + 1}
              </h2>

              <div className="flex items-center gap-2">
                {isAnswered && (
                  <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 size={13} />
                    Answered
                  </span>
                )}

                <span className="rounded-lg border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-semibold capitalize text-violet-700">
                  {data.assessment.difficulty}
                </span>

                <span className="text-sm font-medium text-slate-500">
                  {currentQuestion.marks}{" "}
                  {currentQuestion.marks === 1 ? "point" : "points"}
                </span>
              </div>
            </div>

            <div className="flex-grow p-6 md:p-8">

              <p className="mb-7 text-lg font-medium leading-relaxed text-slate-800">
                {currentQuestion.question_text}
              </p>

              <div className="space-y-3">
                {["A", "B", "C", "D"].map((option) => {
                  const value =
                    currentQuestion[`option_${option.toLowerCase()}`];

                  const selected = answers[currentQuestion.id] === option;

                  return (
                    <label
                      key={option}
                      className={`flex cursor-pointer items-start gap-4 rounded-xl border-2 p-4 transition-all ${
                        selected
                          ? "border-violet-500 bg-violet-50 shadow-sm"
                          : "border-slate-200 bg-white hover:border-violet-200 hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name={currentQuestion.id}
                        value={option}
                        checked={selected}
                        disabled={submitting || remainingSeconds === 0}
                        onChange={() =>
                          selectAnswer(currentQuestion.id, option)
                        }
                        className="mt-1 h-4 w-4 accent-violet-600"
                      />

                      <span
                        className={`text-sm leading-relaxed ${
                          selected
                            ? "font-medium text-slate-900"
                            : "text-slate-700"
                        }`}
                      >
                        <strong className="mr-2">{option}.</strong>
                        {value}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Question Navigation */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 p-5 md:p-6">

              <div className="flex flex-wrap gap-2">

                <button
                  onClick={() => goToQuestion(currentIndex - 1)}
                  disabled={currentIndex === 0 || submitting}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft size={16} />
                  Previous
                </button>

                <button
                  onClick={() => toggleFlag(currentQuestion.id)}
                  disabled={submitting}
                  className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition ${
                    isFlagged
                      ? "border-orange-200 bg-orange-50 text-orange-700"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <Flag size={16} />
                  {isFlagged ? "Remove Flag" : "Flag for Review"}
                </button>
              </div>

              <button
                onClick={() => goToQuestion(currentIndex + 1)}
                disabled={currentIndex === totalQuestions - 1 || submitting}
                className="flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next Question
                <ArrowRight size={16} />
              </button>
            </div>
          </section>

          {/* Question Navigator */}
          <aside className="rounded-2xl border border-white/70 bg-white/85 p-5 shadow-sm backdrop-blur-md lg:sticky lg:top-24">

            <div className="mb-5 flex items-center gap-2">
              <LayoutGrid className="text-slate-800" size={20} />
              <h2 className="font-bold text-slate-900">
                Question Navigator
              </h2>
            </div>

            {/* Legend */}
            <div className="mb-5 flex flex-wrap gap-2 text-xs font-medium">

              <span className="rounded-full bg-violet-100 px-2.5 py-1 text-violet-700">
                Answered
              </span>

              <span className="rounded-full border border-violet-400 px-2.5 py-1 text-violet-700">
                Current
              </span>

              <span className="rounded-full bg-orange-100 px-2.5 py-1 text-orange-700">
                Flagged
              </span>

              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">
                Unanswered
              </span>
            </div>

            {/* Question Grid */}
            <div className="mb-6 grid grid-cols-5 gap-2 sm:grid-cols-6">

              {questions.map((question, index) => {
                const status = getQuestionStatus(question);

                const statusClass = {
                  current:
                    "border-2 border-violet-500 bg-violet-50 text-violet-700",
                  answered:
                    "bg-violet-600 text-white hover:bg-violet-700",
                  flagged:
                    "bg-orange-500 text-white hover:bg-orange-600",
                  unanswered:
                    "bg-slate-100 text-slate-600 hover:bg-slate-200",
                };

                return (
                  <button
                    key={question.id}
                    onClick={() => goToQuestion(index)}
                    disabled={submitting}
                    aria-label={`Go to question ${index + 1}, ${status}`}
                    className={`relative flex h-10 items-center justify-center rounded-lg text-sm font-bold transition ${statusClass[status]}`}
                  >
                    {index + 1}

                    {status === "answered" && (
                      <Check
                        size={11}
                        strokeWidth={3}
                        className="absolute bottom-0.5 right-0.5"
                      />
                    )}

                    {status === "flagged" && (
                      <Flag
                        size={11}
                        fill="currentColor"
                        className="absolute right-0.5 top-0.5"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Answer Summary */}
            <div className="mb-5 grid grid-cols-2 gap-3">

              <div className="rounded-xl bg-violet-50 p-3">
                <p className="text-xs font-medium text-violet-600">
                  Answered
                </p>
                <p className="mt-1 text-xl font-bold text-violet-800">
                  {answeredCount}
                </p>
              </div>

              <div className="rounded-xl bg-slate-100 p-3">
                <p className="text-xs font-medium text-slate-500">
                  Unanswered
                </p>
                <p className="mt-1 text-xl font-bold text-slate-800">
                  {unansweredCount}
                </p>
              </div>
            </div>

            {/* Auto Submit Warning */}
            <div
              className={`flex items-start gap-3 rounded-xl border p-4 ${
                isWarning
                  ? "border-red-100 bg-red-50"
                  : "border-amber-100 bg-amber-50"
              }`}
            >
              <AlertCircle
                size={20}
                className={`mt-0.5 shrink-0 ${
                  isWarning ? "text-red-500" : "text-amber-600"
                }`}
              />

              <p
                className={`text-xs font-medium leading-relaxed ${
                  isWarning ? "text-red-800" : "text-amber-800"
                }`}
              >
                Your answers are saved automatically. The assessment will
                submit when the timer reaches 00:00. Unanswered questions
                will receive no marks.
              </p>
            </div>
          </aside>
        </div>

        {/* Error / Save feedback */}
        {error && (
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        {submitting && (
          <div className="mt-5 flex items-center justify-center gap-2 text-sm font-medium text-violet-700">
            <LoaderCircle size={17} className="animate-spin" />
            Submitting your assessment...
          </div>
        )}
      </main>
    </div>
  );
}
