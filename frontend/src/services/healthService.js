
import api from "./api";

export const checkBackendHealth = async () => {
    const response = await api.get("/health/live");
    return response.data;
};

export const checkDatabaseHealth = async () => {
    const response = await api.get("/health/database");
    return response.data;
};
