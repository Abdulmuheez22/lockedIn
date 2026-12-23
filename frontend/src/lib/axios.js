import axios from "axios";

const ProdBackendUrl = import.meta.env.VITE_BACKEND_URL;
const api = axios.create({
  // baseURL: import.meta.env.PROD ? ProdBackendUrl : "http://localhost:4444/api",
  baseURL: ProdBackendUrl,
  timeout: 90000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

let refreshPromise = null;

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (["ECONNABORTED", "ETIMEDOUT"].includes(error.code)) {
      error.message =
        "The request timed out. Please check your internet connection and try again later.";
    }

    const original = error.config;
    const tokenError = ["TOKEN_EXPIRED", "ACCESS_TOKEN_MISSING"].includes(
      error.response?.data?.code,
    );
    const isRefreshRequest = original?.url?.endsWith("/auth/refreshToken");

    if (!original || !tokenError || original._retry || isRefreshRequest) {
      return Promise.reject(error);
    }

    original._retry = true;
    if (!refreshPromise) {
      refreshPromise = api
        .post("/auth/refreshToken")
        .catch((refreshError) => {
          if (refreshError.response?.status === 401) {
            window.location.href = "/login";
          }
          throw refreshError;
        })
        .finally(() => {
          refreshPromise = null;
        });
    }

    try {
      await refreshPromise;
      return api(original);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  },
);

export default api;
