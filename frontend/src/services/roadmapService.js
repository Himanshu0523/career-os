
import api from "./api";

export const generateRoadmap = async (payload) => {
  const response = await api.post("/roadmaps/generate", payload);
  return response.data;
};

export const getRoadmaps = async () => {
  const response = await api.get("/roadmaps");
  return response.data;
};

export const getRoadmap = async (roadmapId) => {
  const response = await api.get(`/roadmaps/${roadmapId}`);
  return response.data;
};

export const updateRoadmapTask = async (
  roadmapId,
  taskId,
  isCompleted
) => {
  const response = await api.patch(
    `/roadmaps/${roadmapId}/tasks/${taskId}`,
    { is_completed: isCompleted }
  );

  return response.data;
};

export const getRoadmapProgress = async (roadmapId) => {
  const response = await api.get(
    `/roadmaps/${roadmapId}/progress`
  );

  return response.data;
};

export const regenerateRoadmap = async (roadmapId, payload) => {
  const response = await api.put(`/roadmaps/${roadmapId}/regenerate`, payload);
  return response.data;
};