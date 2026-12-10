
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import BrandLogo from "../../../components/common/BrandLogo";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Flag,
  LayoutGrid,
  BookOpen,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const FILTERS = [
  { label: "All", value: "all" },
  { label: "Correct", value: "correct" },
  { label: "Incorrect", value: "incorrect" },
  { label: "Unanswered", value: "unanswered" },
  { label: "Flagged", value: "flagged" },
];

export default function AssessmentReviewPage() {
  const { state } = useLocation();
  const navigate = useNavigate();

  const result = state?.result;
  const assessment = state?.assessment;
  const questions = state?.questions || [];
  const flaggedQuestions = state?.flaggedQuestions || [];

  const [filter, setFilter] = useState("all");
  const [currentQuestionId, setCurrentQuestionId] = useState(null);

  // Result lookup by question ID
  const answerMap = new Map(
    (result?.answers || []).map((answer) => [
      answer.question_id,
      answer,
    ])
  );

  // Combine original question data with submitted results
  const reviewItems = questions.map((question, index) => {
    const answer = answerMap.get(question.id);

    let status = "unanswered";

    if (answer?.selected_option) {
      status = answer.is_correct ? "correct" : "incorrect";
    }

    return {
      ...question,
      answer,
      index,
      status,
      isFlagged: flaggedQuestions.includes(question.id),
    };
  });

  // Apply selected filter
  const filteredQuestions = reviewItems.filter((question) => {
    if (filter === "all") return true;
    if (filter === "flagged") return question.isFlagged;
    return question.status === filter;
  });

  // Current question within the filtered list
  const currentQuestion =
    filteredQuestions.find(
      (question) => question.id === currentQuestionId
    ) || filteredQuestions[0];

  const currentFilteredIndex = currentQuestion
    ? filteredQuestions.findIndex(
        (question) => question.id === currentQuestion.id
      )
    : -1;

  const correctCount = reviewItems.filter(
    (question) => question.status === "correct"
  ).length;

  const incorrectCount = reviewItems.filter(
    (question) => question.status === "incorrect"
  ).length;

  const unansweredCount = reviewItems.filter(
    (question) => question.status === "unanswered"
  ).length;

  const flaggedCount = reviewItems.filter(
    (question) => question.isFlagged
  ).length;

  function changeFilter(value) {
    setFilter(value);
    setCurrentQuestionId(null);
  }

  function goToQuestion(question) {
    setCurrentQuestionId(question.id);
  }

  function goPrevious() {
    if (currentFilteredIndex > 0) {
      setCurrentQuestionId(
        filteredQuestions[currentFilteredIndex - 1].id
      );
    }
  }

  function goNext() {
    if (currentFilteredIndex < filteredQuestions.length - 1) {
      setCurrentQuestionId(
        filteredQuestions[currentFilteredIndex + 1].id
      );
    }
  }

  function getOptionText(question, option) {
    if (!option) return null;

    return question[`option_${option.toLowerCase()}`] || null;
  }

  // Missing review state
  if (!result || questions.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <AlertCircle
            className="mx-auto mb-4 text-amber-500"
            size={42}
          />

          <h1 className="text-2xl font-bold text-slate-900">
            Review unavailable
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            The question review data is not available in this session.
            Please complete an assessment to access its detailed review.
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

  const selectedOption = currentQuestion?.answer?.selected_option;
  const correctOption = currentQuestion?.answer?.correct_option;

  const selectedText = getOptionText(
    currentQuestion || {},
    selectedOption
  );

  const correctText = getOptionText(
    currentQuestion || {},
    correctOption
  );

  return (
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-violet-100/60 via-slate-50 to-blue-50 pb-12 font-sans">

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-white/70 bg-white/90 shadow-sm backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <BrandLogo size="sm" />

          <button
            onClick={() => navigate("/assessments/result", { state })}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft size={16} />
            Back to Results
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">

        {/* Page Heading */}
        <section className="mb-7">
          <div className="flex items-center gap-2 text-sm font-semibold text-violet-600">
            <BookOpen size={17} />
            Assessment Review
          </div>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
            Review Your Answers
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {assessment?.title || "Assessment"} · Review your responses and
            understand the correct answers.
          </p>
        </section>

        {/* Summary */}
        <section className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">

          <div className="rounded-2xl border border-white bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">
              Total Questions
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {reviewItems.length}
            </p>
          </div>

          <div className="rounded-2xl border border-white bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">
              Correct
            </p>
            <p className="mt-2 text-2xl font-bold text-emerald-600">
              {correctCount}
            </p>
          </div>

          <div className="rounded-2xl border border-white bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">
              Incorrect
            </p>
            <p className="mt-2 text-2xl font-bold text-red-600">
              {incorrectCount}
            </p>
          </div>

          <div className="rounded-2xl border border-white bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">
              Unanswered
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-700">
              {unansweredCount}
            </p>
          </div>
        </section>

        {/* Filters */}
        <section className="mb-6 flex flex-wrap items-center gap-2 rounded-2xl border border-white bg-white p-4 shadow-sm">
          <div className="mr-2 flex items-center gap-2 text-sm font-bold text-slate-700">
            <LayoutGrid size={18} />
            Filter:
          </div>

          {FILTERS.map((item) => {
            const active = filter === item.value;

            return (
              <button
                key={item.value}
                onClick={() => changeFilter(item.value)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-violet-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {item.label}
                {item.value === "flagged" && ` (${flaggedCount})`}
              </button>
            );
          })}
        </section>

        {/* Review Layout */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">

          {/* Question Details */}
          <section className="overflow-hidden rounded-2xl border border-white bg-white shadow-sm lg:col-span-8">

            {currentQuestion ? (
              <>
                {/* Question Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 sm:p-6">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Question {currentQuestion.index + 1} of {reviewItems.length}
                    </p>

                    <h2 className="mt-1 text-lg font-bold text-slate-900">
                      {currentQuestion.status === "correct"
                        ? "Correct Answer"
                        : currentQuestion.status === "incorrect"
                          ? "Incorrect Answer"
                          : "Unanswered Question"}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {currentQuestion.status === "correct" && (
                      <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                        <CheckCircle2 size={14} />
                        Correct
                      </span>
                    )}

                    {currentQuestion.status === "incorrect" && (
                      <span className="flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700">
                        <XCircle size={14} />
                        Incorrect
                      </span>
                    )}

                    {currentQuestion.status === "unanswered" && (
                      <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600">
                        Unanswered
                      </span>
                    )}

                    {currentQuestion.isFlagged && (
                      <span className="flex items-center gap-1 rounded-full bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-700">
                        <Flag size={13} />
                        Flagged
                      </span>
                    )}
                  </div>
                </div>

                {/* Question Body */}
                <div className="p-5 sm:p-7">

                  <p className="text-base font-semibold leading-relaxed text-slate-900 sm:text-lg">
                    {currentQuestion.question_text}
                  </p>

                  <div className="mt-6 space-y-3">
                    {["A", "B", "C", "D"].map((option) => {
                      const optionText = getOptionText(
                        currentQuestion,
                        option
                      );

                      const isSelected = selectedOption === option;
                      const isCorrect = correctOption === option;

                      let optionStyle =
                        "border-slate-200 bg-white text-slate-700";

                      if (isCorrect) {
                        optionStyle =
                          "border-emerald-400 bg-emerald-50 text-emerald-900";
                      } else if (isSelected) {
                        optionStyle =
                          "border-red-400 bg-red-50 text-red-900";
                      }

                      return (
                        <div
                          key={option}
                          className={`flex items-start gap-3 rounded-xl border-2 p-4 ${optionStyle}`}
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-sm font-bold shadow-sm">
                            {option}
                          </span>

                          <div className="min-w-0 flex-1 pt-1">
                            <p className="text-sm leading-relaxed">
                              {optionText || "Option text unavailable"}
                            </p>

                            {isCorrect && (
                              <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                                <CheckCircle2 size={13} />
                                Correct answer
                              </span>
                            )}

                            {isSelected && !isCorrect && (
                              <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-red-700">
                                <XCircle size={13} />
                                Your answer
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Answer Details */}
                  <div className="mt-6 grid gap-3 sm:grid-cols-2">

                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <p className="text-xs font-semibold text-slate-500">
                        Your Answer
                      </p>

                      <p className="mt-2 text-sm font-bold text-slate-800">
                        {selectedOption
                          ? `${selectedOption}. ${selectedText || "Option text unavailable"}`
                          : "Not answered"}
                      </p>
                    </div>

                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                      <p className="text-xs font-semibold text-emerald-700">
                        Correct Answer
                      </p>

                      <p className="mt-2 text-sm font-bold text-emerald-900">
                        {correctOption
                          ? `${correctOption}. ${correctText || "Option text unavailable"}`
                          : "Correct answer unavailable"}
                      </p>
                    </div>

                  </div>

                  {/* Explanation */}
                  <div className="mt-6 rounded-xl border border-violet-100 bg-violet-50/70 p-5">
                    <h3 className="flex items-center gap-2 font-bold text-violet-900">
                      <BookOpen size={18} />
                      Explanation
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-violet-900/80">
                      {currentQuestion.answer?.explanation ||
                        "No explanation is available for this question."}
                    </p>
                  </div>

                  {/* Marks */}
                  <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 p-4">
                    <span className="text-sm font-medium text-slate-500">
                      Marks awarded
                    </span>

                    <span className="font-bold text-slate-900">
                      {currentQuestion.answer?.marks_awarded ?? 0} / {currentQuestion.marks}
                    </span>
                  </div>
                </div>

                {/* Previous / Next */}
                <div className="flex items-center justify-between gap-3 border-t border-slate-100 p-5">
                  <button
                    onClick={goPrevious}
                    disabled={currentFilteredIndex <= 0}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={17} />
                    Previous
                  </button>

                  <span className="text-xs font-medium text-slate-400">
                    {currentFilteredIndex + 1} / {filteredQuestions.length}
                  </span>

                  <button
                    onClick={goNext}
                    disabled={
                      currentFilteredIndex === filteredQuestions.length - 1
                    }
                    className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={17} />
                  </button>
                </div>
              </>
            ) : (
              <div className="p-10 text-center">
                <AlertCircle
                  className="mx-auto mb-3 text-slate-400"
                  size={34}
                />

                <h2 className="font-bold text-slate-800">
                  No questions found
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  There are no questions matching this filter.
                </p>

                <button
                  onClick={() => changeFilter("all")}
                  className="mt-4 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white"
                >
                  Show all questions
                </button>
              </div>
            )}
          </section>

          {/* Question Navigator */}
          <aside className="rounded-2xl border border-white bg-white p-5 shadow-sm lg:sticky lg:top-24 lg:col-span-4">

            <h2 className="flex items-center gap-2 font-bold text-slate-900">
              <LayoutGrid size={19} />
              Question Navigator
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Select a question to review its answer.
            </p>

            <div className="mt-5 grid grid-cols-5 gap-2 sm:grid-cols-7 lg:grid-cols-5">
              {filteredQuestions.map((question) => {
                const isCurrent =
                  currentQuestion?.id === question.id;

                const statusStyle = {
                  correct: "bg-emerald-500 text-white",
                  incorrect: "bg-red-500 text-white",
                  unanswered: "bg-slate-100 text-slate-600",
                };

                return (
                  <button
                    key={question.id}
                    onClick={() => goToQuestion(question)}
                    title={`Question ${question.index + 1}: ${question.status}`}
                    aria-label={`Review question ${question.index + 1}`}
                    className={`relative flex h-10 items-center justify-center rounded-lg text-sm font-bold transition ${
                      isCurrent
                        ? "ring-2 ring-violet-500 ring-offset-2"
                        : ""
                    } ${statusStyle[question.status]}`}
                  >
                    {question.index + 1}

                    {question.isFlagged && (
                      <Flag
                        size={10}
                        fill="currentColor"
                        className="absolute right-0.5 top-0.5 text-orange-200"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="mt-6 space-y-3 border-t border-slate-100 pt-5">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-600">
                  <span className="h-3 w-3 rounded bg-emerald-500" />
                  Correct
                </span>
                <strong className="text-slate-800">{correctCount}</strong>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-600">
                  <span className="h-3 w-3 rounded bg-red-500" />
                  Incorrect
                </span>
                <strong className="text-slate-800">{incorrectCount}</strong>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-600">
                  <span className="h-3 w-3 rounded bg-slate-200" />
                  Unanswered
                </span>
                <strong className="text-slate-800">{unansweredCount}</strong>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-600">
                  <Flag size={13} className="text-orange-500" />
                  Flagged
                </span>
                <strong className="text-slate-800">{flaggedCount}</strong>
              </div>
            </div>

          </aside>
        </div>

        {/* Bottom Action */}
        <div className="mt-8 flex justify-center">
          <button
            onClick={() => navigate("/assessments")}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <ArrowLeft size={17} />
            Back to Assessments
          </button>
        </div>

      </div>
    </main>
  );
}
