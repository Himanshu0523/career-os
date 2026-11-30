import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import SavedProjectsPage from "./SavedProjectsPage";
import {
  getSavedProjects,
  updateSavedProjectStatus,
} from "../../../services/projectService";

vi.mock("../../../services/projectService", () => ({
  getSavedProjects: vi.fn(),
  updateSavedProjectStatus: vi.fn(),
}));

describe("SavedProjectsPage", () => {
  const sampleProjects = [
    {
      id: "saved-1",
      status: "in_progress",
      completed_at: null,
      project: {
        id: "project-1",
        title: "REST API with Authentication",
        description: "Build a secure REST API.",
        difficulty: "beginner",
        estimated_hours: 12,
      },
    },
    {
      id: "saved-2",
      status: "completed",
      completed_at: "2026-11-20T10:00:00Z",
      project: {
        id: "project-2",
        title: "AI Resume Analyzer",
        description: "Build a resume analysis application.",
        difficulty: "intermediate",
        estimated_hours: 20,
      },
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    getSavedProjects.mockResolvedValue(sampleProjects);
  });

  it("loads and displays saved projects", async () => {
    render(<SavedProjectsPage />);

    expect(
      await screen.findByText("REST API with Authentication")
    ).toBeInTheDocument();
    expect(
      screen.getByText("AI Resume Analyzer")
    ).toBeInTheDocument();
  });

  it("displays project progress counts", async () => {
    render(<SavedProjectsPage />);

    await screen.findByText("REST API with Authentication");

    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getAllByText("1")).toHaveLength(2);
  });

  it("updates a project's status", async () => {
    const updatedProject = {
      ...sampleProjects[0],
      status: "completed",
      completed_at: "2026-11-30T10:00:00Z",
    };

    updateSavedProjectStatus.mockResolvedValue(updatedProject);

    render(<SavedProjectsPage />);

    await screen.findByText("REST API with Authentication");

    const [statusSelect] = screen.getAllByLabelText("Project status", {
      selector: "select",
    });

    fireEvent.change(statusSelect, {
      target: { value: "completed" },
    });

    await waitFor(() => {
      expect(updateSavedProjectStatus).toHaveBeenCalledWith(
        "saved-1",
        "completed"
      );
    });

    await waitFor(() => {
      expect(statusSelect.value).toBe("completed");
    });
  });

  it("displays an empty state when no projects are saved", async () => {
    getSavedProjects.mockResolvedValue([]);

    render(<SavedProjectsPage />);

    expect(
      await screen.findByText("No saved projects yet")
    ).toBeInTheDocument();
  });

  it("displays an error when loading fails", async () => {
    getSavedProjects.mockRejectedValue(
      new Error("Network failure")
    );

    render(<SavedProjectsPage />);

    expect(
      await screen.findByText("Unable to load saved projects.")
    ).toBeInTheDocument();
  });
});