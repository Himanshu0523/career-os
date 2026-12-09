
import api from "./api";

// Fetch all career categories
export const getCareerCategories = async () => {
  const response = await api.get("/career-categories");
  return response.data;
};

// Fetch careers with pagination and filters
export const getCareers = async (params = {}) => {
  const response = await api.get("/careers", {
    params: {
      page: params.page || 1,
      page_size: params.page_size || 10,
      category_id: params.category_id || undefined,
      search: params.search || undefined,
    },
  });

  return response.data;
};

// Fetch career details by slug
export const getCareerBySlug = async (slug) => {
  const response = await api.get(`/careers/slug/${encodeURIComponent(slug)}`);
  return response.data;
};

// Fetch career details by ID
export const getCareerById = async (careerId) => {
  const response = await api.get(`/careers/${careerId}`);
  return response.data;
};

// Fetch available skills
export const getSkills = async () => {
  const response = await api.get("/skills");
  return response.data;
};

// Fetch authenticated user's assessed skills
export const getMySkills = async () => {
  const response = await api.get("/my-skills");
  return response.data;
};

// Fetch authenticated user's career interests
export const getCareerInterests = async () => {
  const response = await api.get("/career-interests");
  return response.data;
};

// Add a career to authenticated user's interests
export const addCareerInterest = async (careerId) => {
  const response = await api.post("/career-interests", {
    career_id: careerId,
  });

  return response.data;
};

// Remove a career from authenticated user's interests
export const removeCareerInterest = async (careerId) => {
  const response = await api.delete(`/career-interests/${careerId}`);
  return response.data;
};
