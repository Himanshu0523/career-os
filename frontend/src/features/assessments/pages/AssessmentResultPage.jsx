import { useLocation, useNavigate } from "react-router-dom";

export default function AssessmentResultPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const result = state?.result;

  if (!result) {
    return (
      <main className="min-h-screen bg-slate-950 p-8 text-white">
        <h1 className="text-2xl font-bold">Result unavailable</h1>
        <button
          onClick={() => navigate("/assessments")}
          className="mt-5 rounded-lg bg-indigo-600 px-5 py-3"
        >
          Back to assessments
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-white">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold">Assessment Result</h1>

        <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-8">
          <p className="text-slate-400">Your score</p>
          <p className="mt-2 text-5xl font-bold text-indigo-400">
            {result.percentage}%
          </p>

          <p className="mt-3 text-slate-300">
            {result.score} / {result.total_marks} marks
          </p>

          <p className="mt-2 text-slate-400">
            Correct answers: {result.correct_answers} / {result.total_questions}
          </p>
        </div>

        <h2 className="mt-10 text-xl font-bold">Answer review</h2>

        <div className="mt-4 space-y-4">
          {result.answers.map((answer, index) => (
            <article
              key={answer.question_id}
              className="rounded-lg border border-slate-800 bg-slate-900 p-5"
            >
              <p className="font-semibold">Question {index + 1}</p>

              <p className="mt-2">
                Your answer: {answer.selected_option || "Not answered"}
              </p>

              <p className={answer.is_correct ? "text-green-400" : "text-red-400"}>
                Correct answer: {answer.correct_option}
              </p>

              {answer.explanation && (
                <p className="mt-2 text-sm text-slate-400">
                  {answer.explanation}
                </p>
              )}
            </article>
          ))}
        </div>

        <button
          onClick={() => navigate("/assessments")}
          className="mt-8 rounded-lg bg-indigo-600 px-6 py-3 font-semibold"
        >
          Back to assessments
        </button>
      </div>
    </main>
  );
}