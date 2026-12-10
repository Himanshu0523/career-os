import { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Clock3,
  ShieldCheck,
  BookOpen,
  Target,
  CheckCircle2,
  AlertCircle,
  BrainCircuit,
} from "lucide-react";
import { getAssessments } from "../../../services/assessmentService";
import BrandLogo from "../../../components/common/BrandLogo";

export default function PreStartAssessment() {
  const { assessmentId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [assessment, setAssessment] = useState(
    location.state?.assessment || null
  );
  const [loading, setLoading] = useState(!location.state?.assessment);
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
            err.response?.data?.detail ||
              "Unable to load assessment details."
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

  function handleStart() {
    navigate(`/assessments/${assessmentId}/take`);
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        Loading assessment instructions...
      </main>
    );
  }

  if (error || !assessment) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-6 text-center text-white">
        <AlertCircle size={42} className="text-red-400" />
        <p className="mt-4 text-red-400">
          {error || "Assessment not found."}
        </p>
        <button
          onClick={() => navigate("/assessments")}
          className="mt-6 rounded-xl bg-indigo-600 px-6 py-3 font-semibold hover:bg-indigo-500"
        >
          Back to assessments
        </button>
      </main>
    );
  }

  const difficulty = assessment.difficulty || "Not specified";

  return (
    <main className="min-h-screen bg-[#080b14] text-white">
      {/* Header */}
      <header className="border-b border-white/10 bg-slate-950/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <BrandLogo />

          <button
            onClick={() => navigate("/assessments")}
            className="flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to assessments
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-6 py-12">
        {/* Page heading */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-500/10 text-violet-400">
            <BrainCircuit size={32} />
          </div>

          <p className="mt-6 text-sm font-semibold uppercase tracking-[0.25em] text-violet-400">
            Assessment preparation
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Ready to test your skills?
          </h1>

          <p className="mt-4 leading-7 text-slate-400">
            Review the assessment details and instructions before you begin.
            Take a moment to prepare yourself.
          </p>
        </div>

        {/* Assessment details */}
        <section className="mt-12 rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900 to-slate-950 p-7 shadow-2xl shadow-black/20 sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="rounded-full border border-violet-400/20 bg-violet-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-violet-300">
              {difficulty}
            </span>

            <span className="text-sm text-slate-500">
              Skill assessment
            </span>
          </div>

          <h2 className="mt-6 text-2xl font-bold sm:text-3xl">
            {assessment.title}
          </h2>

          <p className="mt-3 max-w-3xl leading-7 text-slate-400">
            {assessment.description ||
              "Evaluate your knowledge and understand your current skill level."}
          </p>

          {/* Real API metadata */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <div className="rounded-xl bg-indigo-500/10 p-3 text-indigo-400">
                <Clock3 size={23} />
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Time duration
                </p>
                <p className="mt-1 text-lg font-semibold">
                  {assessment.duration_minutes} minutes
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-400">
                <Target size={23} />
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Difficulty level
                </p>
                <p className="mt-1 text-lg font-semibold capitalize">
                  {difficulty}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Instructions */}
        <section className="mt-8">
          <div className="mb-5 flex items-center gap-3">
            <BookOpen className="text-violet-400" size={22} />
            <h2 className="text-xl font-bold">
              Before you begin
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {[
              {
                title: "Manage your time",
                description:
                  "Keep track of the countdown and distribute your time across the questions.",
              },
              {
                title: "Read carefully",
                description:
                  "Read each question and all available options before selecting an answer.",
              },
              {
                title: "Save your answers",
                description:
                  "Your selected answers are saved through the assessment system as you answer.",
              },
              {
                title: "Review before submitting",
                description:
                  "Check your selected answers before manually submitting your assessment.",
              },
            ].map((item, index) => (
              <article
                key={item.title}
                className="rounded-2xl border border-white/10 bg-slate-900/70 p-5"
              >
                <div className="flex items-start gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-sm font-bold text-violet-300">
                    {index + 1}
                  </span>

                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold text-white">
                        {item.title}
                      </h3>
                      <CheckCircle2
                        size={16}
                        className="shrink-0 text-emerald-400/80"
                      />
                    </div>
                    <p className="mt-2 text-sm leading-6 text-slate-400">
                      {item.description}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Important information */}
        <section className="mt-8 rounded-2xl border border-amber-400/20 bg-amber-400/[0.05] p-5">
          <div className="flex items-start gap-3">
            <AlertCircle
              size={21}
              className="mt-0.5 shrink-0 text-amber-400"
            />

            <div>
              <h3 className="font-semibold text-amber-300">
                Important
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Your assessment timer starts when you select the Start
                Assessment button. The assessment is automatically submitted
                when the server-side deadline is reached.
              </p>
            </div>
          </div>
        </section>

        {/* Confirmation and CTA */}
        <section className="mt-8 rounded-2xl border border-white/10 bg-slate-900/70 p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <ShieldCheck
              size={22}
              className="mt-0.5 shrink-0 text-emerald-400"
            />

            <div>
              <h3 className="font-semibold">
                You're almost ready
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Make sure you're ready to focus before starting. Once you
                begin, your assessment attempt and timer will be created.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <button
              onClick={() => navigate("/assessments")}
              className="rounded-xl border border-white/10 px-6 py-3 font-medium text-slate-300 transition hover:bg-white/5"
            >
              Cancel
            </button>

            <button
              onClick={handleStart}
              className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-7 py-3.5 font-semibold shadow-lg shadow-indigo-950/40 transition hover:brightness-110"
            >
              Start Assessment Now
              <ArrowRight size={18} />
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
