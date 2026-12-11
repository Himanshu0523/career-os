import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import MockInterviewPage from "./MockInterviewPage";
import {
  evaluateInterviewAnswer,
  generateInterviewQuestion,
  getInterviewGap,
} from "../../../services/interviewService";

vi.mock("../../../services/interviewService", () => ({
  getInterviewGap: vi.fn(),
  generateInterviewQuestion: vi.fn(),
  evaluateInterviewAnswer: vi.fn(),
}));

describe("MockInterviewPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getInterviewGap.mockResolvedValue({
      has_gap: true,
      career_id: "c1",
      career_title: "Backend Developer",
      readiness_percentage: 72,
      skill_name: "SQL",
      gap_score: 2,
      priority: "high",
      recommendation: "Practice joins and query design.",
      report_id: "r1",
    });
    generateInterviewQuestion.mockResolvedValue({
      question:
        "Explain a practical approach to SQL, including one key trade-off.",
      topic: "SQL",
      difficulty: "Advanced",
      hint: "Start with the query constraints and how you would test it.",
      source: "ai",
    });
    evaluateInterviewAnswer.mockResolvedValue({
      score: 82,
      strengths: ["Clear structure"],
      missing_concepts: ["Indexing strategy"],
      improved_answer: "Define the workload, choose indexes, and benchmark.",
      source: "ai",
    });
  });

  it("loads the top gap and generates an interview question", async () => {
    render(
      <MemoryRouter>
        <MockInterviewPage />
      </MemoryRouter>
    );

    expect(await screen.findByText("SQL", { selector: "p" })).toBeInTheDocument();

    await waitFor(() => {
      expect(
        screen.getAllByRole("button", { name: /generate question/i }).length
      ).toBeGreaterThan(0);
    });

    screen.getAllByRole("button", { name: /generate question/i })[0].click();

    expect(
      await screen.findByText(
        "Explain a practical approach to SQL, including one key trade-off."
      )
    ).toBeInTheDocument();

    expect(generateInterviewQuestion).toHaveBeenCalledWith({
      targetRole: "Backend Developer",
      focusSkill: "SQL",
      difficulty: "Advanced",
    });
  });

  it("evaluates a submitted answer", async () => {
    render(
      <MemoryRouter>
        <MockInterviewPage />
      </MemoryRouter>
    );

    await screen.findByText("SQL", { selector: "p" });
    screen.getAllByRole("button", { name: /generate question/i })[0].click();

    const question = await screen.findByText(/Explain a practical approach to SQL/);
    expect(question).toBeInTheDocument();

    const textarea = screen.getByPlaceholderText(/explain your approach/i);
    fireEvent.change(textarea, {
      target: { value: "I would start with the access pattern and choose indexes." },
    });

    fireEvent.click(screen.getByRole("button", { name: /submit for feedback/i }));

    expect(
      await screen.findByText("Define the workload, choose indexes, and benchmark.")
    ).toBeInTheDocument();
    expect(evaluateInterviewAnswer).toHaveBeenCalled();
  });
});