
import api from "./api";

export const getAssessments = async (params = {}) => {
  const response = await api.get("/assessments", { params });
  return response.data;
};

export const startAssessment = async (assessmentId) => {
  const response = await api.post(`/assessments/${assessmentId}/start`);
  return response.data;
};

export const submitAssessment = async (attemptId, answers) => {
  const response = await api.post(
    `/assessments/attempts/${attemptId}/submit`,
    { answers }
  );
  return response.data;
};

export const getAssessmentHistory = async () => {
  const response = await api.get("/assessments/history");
  return response.data;
};
