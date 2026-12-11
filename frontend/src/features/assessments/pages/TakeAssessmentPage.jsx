import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams, Link } from "react-router-dom";
import {
  startAssessment,
  saveAssessmentAnswer,
  submitAssessment,
} from "../../../services/assessmentService";
import { useExamIntegrity } from "../hooks/useExamIntegrity";
import {
  Clock,
  Flag,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  LayoutGrid,
  ChevronDown,
  Sparkles,
} from "lucide-react";

export default function TakeAssessmentPage() {
  const { assessmentId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const initialAttempt = location.state?.attempt || null;
  const [data, setData] = useState(initialAttempt);
  const [answers, setAnswers] = useState({});
  const [flaggedQuestions, setFlaggedQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(!initialAttempt);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [remainingSeconds, setRemainingSeconds] = useState(null);
  const [saveStatus, setSaveStatus] = useState("idle"); // idle | saving | saved | error

  const autoSubmitStartedRef = useRef(false);
  const submissionInProgressRef = useRef(false);
  const handleSubmitRef = useRef(null);
  const pendingSavesRef = useRef(new Map());

  useExamIntegrity({
    attemptId: data?.attempt_id,
    questionIndex: currentIndex,
    enabled: Boolean(data?.attempt_id) && !submitting,
  });

  // Start assessment
  useEffect(() => {
    if (data) return;
    let active = true;
    startAssessment(assessmentId)
      .then((result) => {
        if (active) setData(result);
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.detail || "Unable to start assessment.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [assessmentId, data]);

  // Save selected answer
  function selectAnswer(questionId, option) {
    if (submitting || submissionInProgressRef.current) return;
    setAnswers((previous) => ({ ...previous, [questionId]: option }));
    setSaveStatus("saving");
    setError("");

    if (!data?.attempt_id) return;

    const previousSave = pendingSavesRef.current.get(questionId) || Promise.resolve();
    const savePromise = previousSave
      .catch(() => {})
      .then(() => saveAssessmentAnswer(data.attempt_id, questionId, option));

    pendingSavesRef.current.set(questionId, savePromise);

    savePromise
      .then(() => {
        if (pendingSavesRef.current.get(questionId) === savePromise) {
          pendingSavesRef.current.delete(questionId);
          setSaveStatus("saved");
        }
      })
      .catch((err) => {
        const status = err?.response?.status;
        if (status === 410) {
          if (!autoSubmitStartedRef.current) {
            autoSubmitStartedRef.current = true;
            handleSubmitRef.current?.({ auto: true });
          }
          return;
        }
        if (status === 409) {
          navigate("/assessments/history", { replace: true });
          return;
        }
        if (pendingSavesRef.current.get(questionId) === savePromise) {
          pendingSavesRef.current.delete(questionId);
        }
        setSaveStatus("error");
        setError(err.response?.data?.detail || "Unable to save your answer.");
      });
  }

  // Submit assessment
  async function handleSubmit() {
    if (!data || submissionInProgressRef.current) return;
    submissionInProgressRef.current = true;
    setSubmitting(true);
    setError("");

    try {
      const pendingSaves = [...pendingSavesRef.current.values()];
      if (pendingSaves.length > 0) {
        await Promise.allSettled(pendingSaves.map((promise) => promise.catch(() => {})));
      }

      const payload = Object.entries(answers).map(([question_id, selected_option]) => ({
        question_id,
        selected_option,
      }));

      const result = await submitAssessment(data.attempt_id, payload);
      navigate("/assessments/result", {
        state: {
          result,
          assessment: data.assessment,
          questions: data.questions,
          flaggedQuestions,
        },
      });
    } catch (err) {
      const status = err?.response?.status;
      if (status === 409) {
        navigate("/assessments/history", { replace: true });
        return;
      }
      if (status === 410) {
        setError(err.response?.data?.detail || "This assessment attempt has expired.");
        return;
      }
      setError(err.response?.data?.detail || "Submission failed. Please retry.");
    } finally {
      submissionInProgressRef.current = false;
      setSubmitting(false);
    }
  }

  useEffect(() => {
    handleSubmitRef.current = handleSubmit;
  });

  // Timer
  useEffect(() => {
    if (!data?.expires_at) return;

    function updateCountdown() {
      const deadline = new Date(data.expires_at).getTime();
      const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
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

  function toggleFlag(questionId) {
    setFlaggedQuestions((previous) =>
      previous.includes(questionId)
        ? previous.filter((id) => id !== questionId)
        : [...previous, questionId]
    );
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex items-center gap-3 text-slate-600">
          <LoaderCircle className="animate-spin text-violet-600" size={24} />
          <span className="font-medium text-slate-700">Loading assessment...</span>
        </div>
      </main>
    );
  }

  if (error && !data) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="max-w-md rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
          <AlertCircle className="mx-auto mb-4 text-red-500" size={36} />
          <p className="text-red-600 font-medium">{error}</p>
          <button
            onClick={() => navigate("/assessments")}
            className="mt-5 rounded-xl bg-violet-600 px-5 py-2.5 font-semibold text-white transition hover:bg-violet-700"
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
  const progress = totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0;
  const isFlagged = flaggedQuestions.includes(currentQuestion.id);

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
    <div className="min-h-screen bg-[#f4f7fb] font-sans pb-12">
      
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          
          <div className="flex items-center gap-6">
            <Link to="/dashboard" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600 text-white shadow-sm">
                <Sparkles size={18} />
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900">
                Career<span className="text-violet-600">OS</span>
              </span>
            </Link>
            <div className="hidden h-6 w-px bg-slate-200 sm:block" />
            <h1 className="hidden max-w-xs truncate text-[15px] font-bold text-slate-800 sm:block">
              {data.assessment.title}
            </h1>
            
            {/* Save Status Badge */}
            <div className={`hidden items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold sm:flex ${
              saveStatus === "error" ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"
            }`}>
              {saveStatus === "saving" ? <LoaderCircle size={12} className="animate-spin" /> : <CheckCircle2 size={12} />}
              {saveStatus === "saving" ? "Saving..." : saveStatus === "error" ? "Sync Error" : "Auto-saved"}
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Timer */}
            <div className="flex items-center gap-2 text-indigo-700">
              <Clock size={20} />
              <span className="font-mono text-lg font-bold tracking-tight">{formattedTime}</span>
            </div>

            <button
              onClick={() => handleSubmit()}
              disabled={submitting}
              className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2 text-[14px] font-semibold text-white shadow-sm transition hover:from-violet-700 hover:to-indigo-700 disabled:opacity-50"
            >
              {submitting ? "Submitting..." : "Submit Assessment"}
            </button>

            <div className="hidden h-6 w-px bg-slate-200 sm:block" />
            
            <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-3 shadow-sm cursor-pointer ml-1">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-800 text-[11px] font-bold text-white">HS</div>
              <span className="hidden text-sm font-semibold text-slate-700 sm:block">Himanshu S.</span>
              <ChevronDown size={14} className="text-slate-400" />
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-4 pt-6 sm:px-6">
        
        {/* Progress Bar Section */}
        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between text-[14px] font-semibold text-slate-700">
            <span>Question {currentIndex + 1} of {totalQuestions}</span>
            <span className="text-slate-500">{answeredCount}/{totalQuestions}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-violet-600 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </section>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          
          {/* Left Column: Question Area */}
          <section className="lg:col-span-8 flex flex-col rounded-2xl border border-slate-200 bg-white shadow-sm">
            
            <div className="border-b border-slate-100 p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div className="flex items-center gap-3">
                  <h2 className="text-[22px] font-bold text-slate-900">Question {currentIndex + 1}</h2>
                  {currentQuestion.skill_tag && (
                    <span className="rounded-full bg-violet-100 px-3 py-1 text-[12px] font-semibold text-violet-700">
                      {currentQuestion.skill_tag}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-[13px] font-medium text-slate-500 capitalize">
                  {data.assessment.difficulty || "Intermediate"} • {currentQuestion.marks || 2} pts
                </div>
              </div>

              <p className="text-[16px] leading-relaxed text-slate-800">
                {currentQuestion.question_text}
              </p>
            </div>

            <div className="flex-grow p-6 sm:p-8">
              <div className="space-y-4">
                {["A", "B", "C", "D"].map((option) => {
                  const value = currentQuestion[`option_${option.toLowerCase()}`];
                  if (!value) return null;
                  
                  const selected = answers[currentQuestion.id] === option;

                  return (
                    <label
                      key={option}
                      className={`flex cursor-pointer items-start gap-4 rounded-xl border p-4 transition-all ${
                        selected
                          ? "border-violet-500 bg-violet-50/50"
                          : "border-slate-200 bg-white hover:border-violet-200 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex h-5 items-center mt-0.5">
                        <input
                          type="radio"
                          name={currentQuestion.id}
                          value={option}
                          checked={selected}
                          disabled={submitting || remainingSeconds === 0}
                          onChange={() => selectAnswer(currentQuestion.id, option)}
                          className="h-4 w-4 accent-violet-600"
                        />
                      </div>
                      <span className={`text-[15px] leading-relaxed ${selected ? "text-slate-900 font-medium" : "text-slate-700"}`}>
                        {value}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Navigation Footer */}
            <div className="flex items-center justify-between border-t border-slate-100 p-5 sm:p-6">
              <button
                onClick={() => goToQuestion(currentIndex - 1)}
                disabled={currentIndex === 0 || submitting}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-[14px] font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
              >
                <ArrowLeft size={16} />
                Previous Question
              </button>

              <div className="flex gap-3">
                <button
                  onClick={() => toggleFlag(currentQuestion.id)}
                  disabled={submitting}
                  className={`flex items-center gap-2 rounded-xl border px-5 py-2.5 text-[14px] font-semibold transition ${
                    isFlagged
                      ? "border-amber-300 bg-amber-50 text-amber-800"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <Flag size={16} className={isFlagged ? "fill-amber-500 text-amber-500" : ""} />
                  {isFlagged ? "Unflag" : "Flag for Review"}
                </button>

                <button
                  onClick={() => goToQuestion(currentIndex + 1)}
                  disabled={currentIndex === totalQuestions - 1 || submitting}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-2.5 text-[14px] font-semibold text-white shadow-sm transition hover:from-violet-700 hover:to-indigo-700 disabled:opacity-40"
                >
                  Next Question
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </section>

          {/* Right Column: Navigator Sidebar */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              
              <div className="mb-5 flex items-center gap-2">
                <LayoutGrid size={18} className="text-slate-800" />
                <h2 className="text-[16px] font-bold text-slate-900">Question Navigator</h2>
              </div>

              {/* Legend */}
              <div className="mb-5 flex flex-wrap gap-2 text-[11px] font-semibold">
                <span className="flex items-center gap-1.5 rounded-md bg-violet-100 px-2 py-1 text-violet-700">
                  Answered
                </span>
                <span className="flex items-center gap-1.5 rounded-md border border-violet-400 bg-white px-2 py-1 text-violet-700">
                  Current
                </span>
                <span className="flex items-center gap-1.5 rounded-md bg-amber-100 px-2 py-1 text-amber-700">
                  Flagged
                </span>
                <span className="flex items-center gap-1.5 rounded-md bg-slate-100 px-2 py-1 text-slate-600">
                  Unanswered
                </span>
              </div>

              {/* Grid */}
              <div className="mb-6 grid grid-cols-5 gap-2.5">
                {questions.map((question, index) => {
                  const status = getQuestionStatus(question);
                  
                  let baseClass = "flex h-10 items-center justify-center rounded-lg text-[13px] font-bold transition relative ";
                  if (status === "current") baseClass += "border-2 border-violet-500 bg-white text-violet-700";
                  else if (status === "answered") baseClass += "bg-violet-600 text-white hover:bg-violet-700";
                  else if (status === "flagged") baseClass += "bg-orange-100 text-orange-700 border border-orange-200 hover:bg-orange-200";
                  else baseClass += "bg-slate-100 text-slate-600 hover:bg-slate-200";

                  return (
                    <button
                      key={question.id}
                      onClick={() => goToQuestion(index)}
                      disabled={submitting}
                      className={baseClass}
                    >
                      {index + 1}
                      {status === "answered" && <CheckCircle2 size={12} className="absolute top-1 right-1 opacity-70" />}
                      {status === "flagged" && <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-orange-500" />}
                    </button>
                  );
                })}
              </div>

              {/* Auto-Save Info */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 size={18} className="shrink-0 text-emerald-500 mt-0.5" />
                  <div>
                    <p className="text-[13px] font-bold text-slate-800">Auto-Save Active</p>
                    <p className="text-[12px] text-slate-500 mt-0.5">All progress is being saved locally and synced to cloud</p>
                  </div>
                </div>
              </div>

            </div>
          </aside>

        </div>

        {/* Global Error */}
        {error && (
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 shadow-sm">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}
      </main>
    </div>
  );
}