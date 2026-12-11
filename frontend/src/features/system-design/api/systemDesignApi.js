import api from "../../../services/api";


export function getSystemDesignPrompts() {
  return api.get("/system-design").then((response) => response.data);
}

export function getSystemDesignPrompt(promptId) {
  return api.get(`/system-design/${promptId}`).then((response) => response.data);
}

export function submitSystemDesign(promptId, payload) {
  return api
    .post(`/system-design/${promptId}/submit`, payload)
    .then((response) => response.data);
}