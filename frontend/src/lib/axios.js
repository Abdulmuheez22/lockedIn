import axios from "axios";
import.meta.env.VITE_BACKEND_URL;

const ProdBackendUrl = import.meta.env.VITE_BACKEND_URL;
const api = axios.create({
  baseURL: ProdBackendUrl || "http://localhost:4444/api",
  // timeout: 90000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.response.use( (res) => res, async (error) => {
    const original = error.config;
    const tokenError = ["TOKEN_EXPIRED", "ACCESS_TOKEN_MISSING"].includes(
      error.response?.data?.code,
    );
    if (original && tokenError && !original._retry) {
      original._retry = true;
      try {
        await api.post("/auth/refreshToken");
        return api(original);
      } catch {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  },
);

export default api;
