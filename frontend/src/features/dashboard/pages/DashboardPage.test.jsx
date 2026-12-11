import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import DashboardPage from "./DashboardPage";
import { AuthContext } from "../../../context/useAuth";

vi.mock("../../../services/careerService", () => ({
  getMySkills: vi.fn(),
  getSkills: vi.fn(),
}));
vi.mock("../../../services/skillGapService", () => ({
  getSkillGapReports: vi.fn(),
}));
vi.mock("../../../services/roadmapService", () => ({
  getRoadmaps: vi.fn(),
}));
vi.mock("../../../services/assessmentService", () => ({
  getAssessments: vi.fn(),
  getAssessmentHistory: vi.fn(),
}));
vi.mock("../../../services/projectService", () => ({
  getSavedProjects: vi.fn(),
}));

import { getMySkills, getSkills } from "../../../services/careerService";
import { getSkillGapReports } from "../../../services/skillGapService";
import { getRoadmaps } from "../../../services/roadmapService";
import {
  getAssessments,
  getAssessmentHistory,
} from "../../../services/assessmentService";
import { getSavedProjects } from "../../../services/projectService";

describe("DashboardPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getMySkills.mockResolvedValue([{ skill_id: "s1", skill_name: "Python" }]);
    getSkills.mockResolvedValue([
      { id: "s1", name: "Python" },
      { id: "s2", name: "SQL" },
    ]);
    getSkillGapReports.mockResolvedValue([
          {
            id: "r1",
            career_id: "c1",
            career_title: "Backend Developer",
            readiness_percentage: 72,
            missing_skills: 3,
            total_required_skills: 6,
            matched_skills: 3,
            items: [
              {
                skill_id: "s1",
                skill_name: "Python",
                current_level: "advanced",
                required_level: "beginner",
                gap_score: 0,
                priority: "low",
                is_required: true,
                recommendation: "Keep practicing.",
              },
              {
                skill_id: "s2",
                skill_name: "SQL",
                current_level: "beginner",
                required_level: "advanced",
                gap_score: 2,
                priority: "high",
                is_required: true,
                recommendation: "Practice joins and query design.",
              },
              {
                skill_id: "s3",
                skill_name: "React",
                current_level: "not_assessed",
                required_level: "intermediate",
                gap_score: 2,
                priority: "high",
                is_required: true,
                recommendation: "Learn components and hooks.",
              },
            ],
          },
        ]);
    getRoadmaps.mockResolvedValue([
      {
        id: "rm1",
        title: "Backend Developer Learning Roadmap",
        status: "active",
        phases: [
          {
            id: "p1",
            title: "Foundation Building",
            duration_weeks: 4,
            is_completed: true,
            tasks: [{ id: "t1", title: "Learn SQL", is_completed: true }],
          },
          {
            id: "p2",
            title: "Practical Skill Development",
            duration_weeks: 4,
            is_completed: false,
            tasks: [
              { id: "t2", title: "Master System Design", is_completed: false },
            ],
          },
        ],
      },
    ]);
    getAssessments.mockResolvedValue([
      {
        id: "a1",
        title: "Python Core Quiz",
        difficulty: "intermediate",
        duration_minutes: 15,
      },
    ]);
    getAssessmentHistory.mockResolvedValue([
      {
        attempt_id: "att1",
        assessment_id: "a1",
        assessment_title: "Python Core Quiz",
        score: 8,
        total_marks: 10,
        percentage: 80,
        status: "submitted",
        submitted_at: "2026-12-01T10:00:00Z",
      },
    ]);
    getSavedProjects.mockResolvedValue([]);
  });

  it("renders user greeting, KPI metrics, active roadmap, gaps, and recent assessments", async () => {
      render(
        <AuthContext.Provider
          value={{
            user: { full_name: "Alex Rivera", email: "alex@example.com" },
            loading: false,
            isAuthenticated: true,
            login: vi.fn(),
            register: vi.fn(),
            logout: vi.fn(),
            refreshUser: vi.fn(),
          }}
        >
          <MemoryRouter>
            <DashboardPage />
          </MemoryRouter>
        </AuthContext.Provider>
      );

      expect(await screen.findByText(/Alex Rivera/i)).toBeInTheDocument();
      expect(screen.getByText("Role Readiness")).toBeInTheDocument();
      expect(screen.getByText("Active Skill Gaps")).toBeInTheDocument();
      expect(screen.getByText("Assessments Completed")).toBeInTheDocument();
      expect(screen.getAllByText("Saved Projects").length).toBeGreaterThan(0);

      const readinessCard = screen.getByText("Role Readiness").closest("div");
      expect(readinessCard).toHaveTextContent("72%");

      const gapCard = screen.getByText("Active Skill Gaps").closest("div");
      expect(gapCard).toHaveTextContent("2");

      expect(screen.getByText(/Active Roadmap Progress/)).toBeInTheDocument();
      expect(screen.getByText(/Master System Design/)).toBeInTheDocument();
      expect(screen.getByText("Top Priority Skill Gaps")).toBeInTheDocument();
      expect(screen.getByText("SQL")).toBeInTheDocument();
      expect(screen.getByText("Recent Assessments")).toBeInTheDocument();
      expect(screen.getByText("Python Core Quiz")).toBeInTheDocument();
      expect(screen.getByText("Next Steps")).toBeInTheDocument();
    });
  });

