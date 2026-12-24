import axios from "axios";
import { showErrorToast } from "../utils/errorToast";

const ProdBackendUrl = import.meta.env.VITE_BACKEND_URL;
const api = axios.create({
  baseURL: import.meta.env.PROD ? ProdBackendUrl : "http://localhost:4444/api",
  // baseURL: ProdBackendUrl,
  timeout: 120000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

let refreshPromise = null;

const getServerMessage = (data) => {
  const message = [
    data?.message,
    data?.meesage,
    data?.error,
    data?.error?.message,
  ].find((value) => typeof value === "string" && value.trim());
  if (message) return message.trim();

  if (Array.isArray(data?.errors)) {
    const messages = data.errors
      .map((item) =>
        typeof item === "string" ? item : item?.message,
      )
      .filter((item) => typeof item === "string" && item.trim());
    if (messages.length) return messages.join(" ");
  }

  return "";
};

const getErrorToast = (error) => {
  if (error.response) {
    const { status, data } = error.response;
    return {
      title: `${
        status >= 500 ? "Server error" : "Request rejected"
      } (HTTP ${status})`,
      message:
        getServerMessage(data) ||
        `The server returned HTTP ${status}. Please try again.`,
    };
  }

  if (
    ["ECONNABORTED", "ETIMEDOUT", "ERR_NETWORK"].includes(error.code) ||
    error.request
  ) {
    const timedOut = ["ECONNABORTED", "ETIMEDOUT"].includes(error.code);
    return {
      title: timedOut ? "Network request timed out" : "Network connection error",
      message: timedOut
        ? "The server took too long to respond. Check your connection and try again."
        : "Unable to reach the server. Check your internet connection and try again.",
    };
  }

  return {
    title: "Request could not be completed",
    message: error.message || "Unable to prepare the request.",
  };
};

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const tokenError = ["TOKEN_EXPIRED", "ACCESS_TOKEN_MISSING"].includes(
      error.response?.data?.code,
    );
    const isRefreshRequest = original?.url?.endsWith("/auth/refreshToken");

    if (!original || !tokenError || original._retry || isRefreshRequest) {
      const { title, message } = getErrorToast(error);
      if (!(isRefreshRequest && error.response?.status === 401)) {
        showErrorToast(message, title);
      }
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
