import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  startAssessment,
  saveAssessmentAnswer,
  submitAssessment,
} from "../../../services/assessmentService";

export default function TakeAssessmentPage() {
  const { assessmentId } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [remainingSeconds, setRemainingSeconds] = useState(null);
  const autoSubmitStartedRef = useRef(false);
  const submissionInProgressRef = useRef(false);
  const handleSubmitRef = useRef(null);

  const pendingSavesRef = useRef(new Map());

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

  function selectAnswer(questionId, option) {
    // Update the UI immediately.
    setAnswers((previous) => ({
      ...previous,
      [questionId]: option,
    }));

    if (!data?.attempt_id) return;

    // Wait for the previous save of this question.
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
        // Remove only after a successful save.
        if (pendingSavesRef.current.get(questionId) === savePromise) {
          pendingSavesRef.current.delete(questionId);
        }
      })
      .catch((err) => {
        // Keep the failed promise so final submission can detect the failure.
        setError(
          err.response?.data?.detail ||
            "Unable to save your answer. Please try again."
        );
      });
  }

  async function handleSubmit({ auto = false } = {}) {
    if (!data || submissionInProgressRef.current) return;

    submissionInProgressRef.current = true;
    setSubmitting(true);
    setError("");

    try {
      const pendingSaves = [...pendingSavesRef.current.values()];

      if (auto) {
        // At expiry, ignore failed saves and submit answers already saved.
        await Promise.all(
          pendingSaves.map((savePromise) => savePromise.catch(() => {}))
        );
      } else {
        // Manual submission must wait for every answer to save successfully.
        await Promise.all(pendingSaves);
      }

      // Submit saved answers. Unanswered questions remain incorrect.
      const result = await submitAssessment(data.attempt_id, []);

      navigate("/assessments/result", {
        state: { result },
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

  if (loading) {
    return <main className="min-h-screen bg-slate-950 p-8 text-white">Loading assessment...</main>;
  }

  if (error && !data) {
    return <main className="min-h-screen bg-slate-950 p-8 text-red-400">{error}</main>;
  }

  if (!data) return null;

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-white">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold">
          {data.assessment.title}
        </h1>

        <p className="mt-2 text-slate-400">
          Answer the questions before the timer expires.
        </p>

        <div className="mt-6 flex items-center justify-between rounded-xl border border-slate-700 bg-slate-900 px-5 py-4">
          <div>
            <p className="text-sm text-slate-400">Time remaining</p>
            <p className="text-xs text-slate-500">
              Your assessment submits automatically at zero.
            </p>
          </div>

          <div
            className={`font-mono text-2xl font-bold ${
              remainingSeconds !== null && remainingSeconds <= 60
                ? "text-red-400"
                : "text-indigo-400"
            }`}
          >
            {remainingSeconds === null
              ? "--:--"
              : `${String(Math.floor(remainingSeconds / 60)).padStart(2, "0")}:${String(
                  remainingSeconds % 60
                ).padStart(2, "0")}`}
          </div>
        </div>

        <div className="mt-8 space-y-6">
          {data.questions.map((question, index) => (
            <section
              key={question.id}
              className="rounded-xl border border-slate-800 bg-slate-900 p-6"
            >
              <h2 className="font-semibold">
                {index + 1}. {question.question_text}
              </h2>

              <div className="mt-4 space-y-3">
                {["A", "B", "C", "D"].map((option) => {
                  const value = question[`option_${option.toLowerCase()}`];

                  return (
                    <label
                      key={option}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 ${
                        answers[question.id] === option
                          ? "border-indigo-500 bg-indigo-500/10"
                          : "border-slate-700"
                      }`}
                    >
                      <input
                        type="radio"
                        name={question.id}
                        value={option}
                        checked={answers[question.id] === option}
                        onChange={() => selectAnswer(question.id, option)}
                      />
                      <span>{option}. {value}</span>
                    </label>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        {error && <p className="mt-5 text-red-400">{error}</p>}

        <button
          disabled={submitting}
          onClick={() => handleSubmit()}
          className="mt-8 w-full rounded-lg bg-indigo-600 px-5 py-4 font-semibold disabled:opacity-50"
        >
          {submitting ? "Submitting..." : "Submit assessment"}
        </button>
      </div>
    </main>
  );
}