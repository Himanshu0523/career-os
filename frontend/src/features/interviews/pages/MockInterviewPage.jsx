import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Brain,
  CheckCircle2,
  Lightbulb,
  Loader2,
  RefreshCw,
  Target,
} from "lucide-react";

import {
  evaluateInterviewAnswer,
  generateInterviewQuestion,
  getInterviewGap,
} from "../../../services/interviewService";

function scoreTone(score) {
  if (score >= 75) return "bg-emerald-100 text-emerald-700";
  if (score >= 50) return "bg-amber-100 text-amber-700";
  return "bg-rose-100 text-rose-700";
}

function scoreLabel(score) {
  if (score >= 75) return "Strong";
  if (score >= 50) return "Developing";
  return "Needs work";
}

export default function MockInterviewPage() {
  const [gap, setGap] = useState(null);
  const [loadingGap, setLoadingGap] = useState(true);
  const [question, setQuestion] = useState(null);
  const [answer, setAnswer] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [evaluation, setEvaluation] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadGap() {
      try {
        const data = await getInterviewGap();
        if (active) setGap(data);
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.detail || "Unable to load your top skill gap."
          );
        }
      } finally {
        if (active) setLoadingGap(false);
      }
    }

    loadGap();

    return () => {
      active = false;
    };
  }, []);

  async function handleNewQuestion() {
    if (!gap?.has_gap || busy) return;

    setBusy(true);
    setError("");
    setEvaluation(null);
    setAnswer("");
    setShowHint(false);

    try {
      const data = await generateInterviewQuestion({
        targetRole: gap.career_title || "Target role",
        focusSkill: gap.skill_name,
        difficulty: "Advanced",
      });
      setQuestion(data);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to generate a question."
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleEvaluate(event) {
    event.preventDefault();
    if (!question || busy) return;

    if (answer.trim().length < 15) {
      setError("Please write at least 15 characters before submitting.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      const data = await evaluateInterviewAnswer({
        question: question.question,
        answer,
      });
      setEvaluation(data);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to evaluate your answer."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#f8f7ff] via-white to-[#f0f6ff] px-5 py-8 text-slate-900">
      <div className="mx-auto max-w-5xl space-y-6">
        <Link
          to="/skill-gaps"
          className="inline-flex items-center gap-2 text-xs font-semibold text-violet-600 transition hover:text-violet-700"
        >
          <ArrowLeft size={15} />
          Skill gaps
        </Link>

        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-violet-600">
              Practice mode
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              AI Mock Interview
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-500">
              Answer a scenario-based question about your top skill gap and get
              structured feedback on clarity, depth, and missing concepts.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white/90 px-5 py-4 text-right shadow-xs">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Top gap
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {loadingGap ? "Loading..." : gap?.has_gap ? gap.skill_name : "No gaps"}
            </p>
            {gap?.has_gap && (
              <p className="mt-0.5 text-xs text-slate-500">
                {gap.readiness_percentage}% role ready
              </p>
            )}
          </div>
        </header>

        {loadingGap ? (
          <div className="h-80 animate-pulse rounded-3xl border border-slate-200/80 bg-white/70" />
        ) : gap?.has_gap ? (
          <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
            <section className="rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-xs backdrop-blur-xl">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                    {gap.skill_name}
                  </span>
                  <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-600">
                    Gap {gap.gap_score}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleNewQuestion}
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-violet-700 hover:to-indigo-700 disabled:opacity-60"
                >
                  {busy && !question ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      Generating...
                    </>
                  ) : question ? (
                    <>
                      <RefreshCw size={15} />
                      New Question
                    </>
                  ) : (
                    <>
                      <Brain size={15} />
                      Generate Question
                    </>
                  )}
                </button>
              </div>

              {question ? (
                <>
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-500">
                      {question.topic} · {question.difficulty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowHint((value) => !value)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 transition hover:text-blue-700"
                    >
                      <Lightbulb size={14} />
                      {showHint ? "Hide Hint" : "Show Hint"}
                    </button>
                  </div>

                  <p className="mt-4 text-lg font-medium leading-relaxed text-slate-900">
                    {question.question}
                  </p>

                  {showHint && (
                    <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                      <strong>Hint:</strong> {question.hint}
                    </div>
                  )}

                  <form onSubmit={handleEvaluate} className="mt-5 space-y-3">
                    <textarea
                      value={answer}
                      onChange={(event) => setAnswer(event.target.value)}
                      rows={6}
                      placeholder="Explain your approach, trade-offs, and how you would test it..."
                      className="w-full resize-none rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-800 shadow-xs outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs text-slate-500">
                        {answer.trim().length}/15 minimum
                      </p>
                      <button
                        type="submit"
                        disabled={answer.trim().length < 15 || busy}
                        className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
                      >
                        {busy ? (
                          <>
                            <Loader2 size={15} className="animate-spin" />
                            Evaluating...
                          </>
                        ) : (
                          "Submit for Feedback"
                        )}
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <div className="mt-6 rounded-2xl border border-dashed border-slate-200 p-8 text-center">
                  <Brain size={32} className="mx-auto text-slate-300" />
                  <p className="mt-3 text-sm font-medium text-slate-700">
                    Your question will appear here.
                  </p>
                  <button
                    type="button"
                    onClick={handleNewQuestion}
                    disabled={busy}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-violet-700 disabled:opacity-60"
                  >
                    {busy ? "Generating..." : "Generate Question"}
                  </button>
                </div>
              )}

              {error && (
                <p className="mt-4 flex items-start gap-2 text-sm text-rose-600">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  {error}
                </p>
              )}
            </section>

            <aside className="rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-xs backdrop-blur-xl">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={18} className="text-violet-600" />
                <h2 className="text-lg font-bold text-slate-900">AI Feedback</h2>
              </div>

              {evaluation ? (
                <div className="mt-4 space-y-4">
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                        Score
                      </p>
                      <p className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
                        {evaluation.score}
                        <span className="text-sm font-medium text-slate-400">
                          /100
                        </span>
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${scoreTone(
                        evaluation.score
                      )}`}
                    >
                      {scoreLabel(evaluation.score)}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-600 to-indigo-500"
                      style={{ width: `${evaluation.score}%` }}
                    />
                  </div>

                  {evaluation.source === "fallback" && (
                    <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">
                      AI evaluation is unavailable in this session, so this is a
                      deterministic practice fallback.
                    </p>
                  )}

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl bg-emerald-50 p-4">
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
                        Strengths
                      </h3>
                      <ul className="mt-2 space-y-1 text-sm text-slate-700">
                        {evaluation.strengths.length ? (
                          evaluation.strengths.map((item, index) => (
                            <li key={`${item}-${index}`}>• {item}</li>
                          ))
                        ) : (
                          <li>No specific strengths recorded.</li>
                        )}
                      </ul>
                    </div>

                    <div className="rounded-2xl bg-rose-50 p-4">
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-rose-800">
                        Missing concepts
                      </h3>
                      <ul className="mt-2 space-y-1 text-sm text-slate-700">
                        {evaluation.missing_concepts.length ? (
                          evaluation.missing_concepts.map((item, index) => (
                            <li key={`${item}-${index}`}>• {item}</li>
                          ))
                        ) : (
                          <li>No missing concepts flagged.</li>
                        )}
                      </ul>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Model answer
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-800">
                      {evaluation.improved_answer}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="mt-6 rounded-2xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                  Submit an answer to see structured AI feedback.
                </div>
              )}
            </aside>
          </div>
        ) : (
          <section className="rounded-3xl border border-slate-200/80 bg-white/90 p-10 text-center shadow-xs backdrop-blur-xl">
            <Target size={34} className="mx-auto text-slate-300" />
            <h2 className="mt-4 text-xl font-bold text-slate-900">
              {gap ? "No gaps to practice" : "No skill gap report yet"}
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-slate-500">
              {gap
                ? "You meet every tracked requirement for this career. Come back after a new assessment or roadmap update."
                : "Run a skill gap analysis first, then practice your highest-priority missing skill here."}
            </p>
            <Link
              to="/skill-gaps"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-violet-700"
            >
              <Brain size={15} />
              {gap ? "Review skill gaps" : "Analyze skills"}
            </Link>
          </section>
        )}
      </div>
    </main>
  );
}