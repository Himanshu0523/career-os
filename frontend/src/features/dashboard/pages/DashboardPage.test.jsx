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
        readiness_percentage: 72,
        missing_skills: 3,
        total_required_skills: 6,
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
    getAssessmentHistory.mockResolvedValue([{ attempt_id: "att1" }]);
    getSavedProjects.mockResolvedValue([]);
  });

  it("renders user greeting, KPI metrics, roadmap timeline, and actions", async () => {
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
    expect(await screen.findByText("1/2")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("Master System Design")).toBeInTheDocument();
    expect(screen.getByText("Interactive Career Roadmap")).toBeInTheDocument();
    expect(screen.getByText("Recommended Actions")).toBeInTheDocument();
  });
});

