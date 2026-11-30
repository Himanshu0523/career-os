
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  startAssessment,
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
    setAnswers((previous) => ({
      ...previous,
      [questionId]: option,
    }));
  }

  async function handleSubmit() {
    if (!data) return;

    if (Object.keys(answers).length !== data.questions.length) {
      setError("Please answer every question before submitting.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const payload = data.questions.map((question) => ({
        question_id: question.id,
        selected_option: answers[question.id],
      }));

      const result = await submitAssessment(data.attempt_id, payload);

      navigate("/assessments/result", {
        state: { result },
      });
    } catch (err) {
      setError(
        err.response?.data?.detail || "Submission failed. Please retry."
      );
    } finally {
      setSubmitting(false);
    }
  }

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
          Answer every question and submit when ready.
        </p>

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
          onClick={handleSubmit}
          className="mt-8 w-full rounded-lg bg-indigo-600 px-5 py-4 font-semibold disabled:opacity-50"
        >
          {submitting ? "Submitting..." : "Submit assessment"}
        </button>
      </div>
    </main>
  );
}
