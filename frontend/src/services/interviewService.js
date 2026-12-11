import api from "./api";

export const getInterviewGap = async () => {
  const response = await api.get("/interviews/gap");
  return response.data;
};

export const generateInterviewQuestion = async ({
  targetRole,
  focusSkill,
  difficulty = "Advanced",
}) => {
  const response = await api.post("/interviews/question", {
    target_role: targetRole,
    focus_skill: focusSkill,
    difficulty,
  });
  return response.data;
};

export const evaluateInterviewAnswer = async ({
  question,
  answer,
}) => {
  const response = await api.post("/interviews/evaluate", {
    question,
    answer,
  });
  return response.data;
};