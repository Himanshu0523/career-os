
import api from "./api";

export const analyzeSkillGap = async (careerId) => {
  const response = await api.post("/skill-gaps/analyze", {
    career_id: careerId,
  });

  return response.data;
};

export const getSkillGapReports = async () => {
  const response = await api.get("/skill-gaps/reports");
  return response.data;
};

export const getSkillGapReport = async (reportId) => {
  const response = await api.get(`/skill-gaps/reports/${reportId}`);
  return response.data;
};
