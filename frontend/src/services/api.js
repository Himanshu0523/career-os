
import axios from "axios";
import { getAccessToken } from "./authToken";

const api = axios.create({
    baseURL:
      import.meta.env.VITE_API_BASE_URL ||
      "http://127.0.0.1:8000/api/v1",

    withCredentials: true,

    headers: {
      "Content-Type": "application/json",
    },
});

// Attach the access token to every outgoing request.
api.interceptors.request.use(
    (config) => {
      const accessToken = getAccessToken();

      if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }

      return config;
    },
    (error) => Promise.reject(error)
);

export default api;
