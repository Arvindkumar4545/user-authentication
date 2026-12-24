import axios from "axios";

// Read backend URL from client/.env (remove any trailing slash)
const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

// Create a shared Axios instance for all API calls
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Callback set by AuthContext so a 401 response can log the user out cleanly
let unauthorizedHandler = null;

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
};

// Request interceptor: automatically attach "Authorization: Bearer <token>"
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: detect expired or invalid tokens on protected requests
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const code = error.response?.data?.code;
    const requestUrl = error.config?.url || "";

    // Do NOT trigger auto-logout for wrong password on login/register forms
    const isAuthFormRequest =
      requestUrl.includes("/api/auth/login") ||
      requestUrl.includes("/api/auth/register");

    if (status === 401 && !isAuthFormRequest && unauthorizedHandler) {
      const message =
        code === "TOKEN_EXPIRED"
          ? "Your session has expired after 1 hour. Please log in again."
          : "Your session is no longer valid. Please log in again.";
      unauthorizedHandler(message);
    }

    return Promise.reject(error);
  }
);

export default api;
