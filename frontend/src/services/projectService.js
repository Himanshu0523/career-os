
import api from "./api";

export const getProjects = async (params = {}) => {
  const response = await api.get("/projects", { params });
  return response.data;
};

export const getProjectRecommendations = async (params = {}) => {
  const response = await api.get("/projects/recommendations", { params });
  return response.data;
};

export const getProjectById = async (projectId) => {
  const response = await api.get(`/projects/${projectId}`);
  return response.data;
};

// Save a project
export const saveProject = async (projectId) => {
  const response = await api.post("/projects/saved", {
    project_id: projectId,
  });
  return response.data;
};

// Get student's saved projects
export const getSavedProjects = async () => {
  const response = await api.get("/projects/saved");
  return response.data;
};

// Update saved project status
export const updateSavedProjectStatus = async (
  savedProjectId,
  status
) => {
  const response = await api.patch(
    `/projects/saved/${savedProjectId}`,
    { status }
  );
  return response.data;
};
