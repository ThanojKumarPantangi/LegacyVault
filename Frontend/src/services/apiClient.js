import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor for token injection
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

const extractFieldErrors = (data) => {
  if (!data || typeof data !== "object") return null;
  const raw = data.fieldErrors || data.errors || data.error?.errors;
  if (!raw) return null;

  if (Array.isArray(raw)) {
    const mapped = {};
    for (const item of raw) {
      if (item && typeof item === "object") {
        const key = item.field || item.path || item.param;
        const msg = item.message || item.msg;
        if (key && msg) mapped[key] = msg;
      }
    }
    return Object.keys(mapped).length > 0 ? mapped : null;
  }

  if (typeof raw === "object") {
    const mapped = {};
    for (const [key, val] of Object.entries(raw)) {
      if (typeof val === "string") mapped[key] = val;
      else if (val && typeof val === "object" && val.message) mapped[key] = val.message;
    }
    return Object.keys(mapped).length > 0 ? mapped : null;
  }

  return null;
};

const parseErrorPayload = async (error) => {
  const data = error.response?.data;
  if (!data) return null;

  if (typeof Blob !== "undefined" && data instanceof Blob) {
    try {
      const text = await data.text();
      return JSON.parse(text);
    } catch {
      return null;
    }
  }

  return typeof data === "object" ? data : null;
};

let refreshPromise = null;

const SKIP_REFRESH_URLS = [
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/change-password",
];

// Response interceptor for error normalization & silent token refresh
apiClient.interceptors.response.use(
  (response) => {
    if (
      response.config.responseType &&
      response.config.responseType !== "json"
    ) {
      return response;
    }

    return response.data;
  },
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status || 0;
    const requestUrl = originalRequest?.url || "";
    const shouldAttemptRefresh =
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !SKIP_REFRESH_URLS.some((path) => requestUrl.includes(path)) &&
      !!localStorage.getItem("refreshToken");

    if (shouldAttemptRefresh) {
      originalRequest._retry = true;
      try {
        if (!refreshPromise) {
          const refreshToken = localStorage.getItem("refreshToken");
          refreshPromise = axios
            .post(`${API_BASE_URL}/auth/refresh`, { refreshToken })
            .then((res) => {
              const { token, refreshToken: newRefreshToken } = res.data?.data || {};
              if (!token) throw new Error("Failed to refresh session");
              localStorage.setItem("token", token);
              if (newRefreshToken) {
                localStorage.setItem("refreshToken", newRefreshToken);
              }
              return token;
            })
            .finally(() => {
              refreshPromise = null;
            });
        }

        const newToken = await refreshPromise;
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      } catch {
        localStorage.removeItem("token");
        localStorage.removeItem("refreshToken");
      }
    }

    const normalizedError = {
      message: "An unexpected error occurred. Please try again.",
      errorCode: "UNKNOWN_ERROR",
      status: status || 500,
      fieldErrors: null,
    };

    if (error.code === "ECONNABORTED") {
      normalizedError.message = "Request timed out. Please check your connection and try again.";
      normalizedError.errorCode = "REQUEST_TIMEOUT";
      normalizedError.status = 408;
      return Promise.reject(normalizedError);
    }

    if (!error.response) {
      normalizedError.message = "Network error. Unable to reach the server. Please try again.";
      normalizedError.errorCode = "NETWORK_ERROR";
      return Promise.reject(normalizedError);
    }

    const data = await parseErrorPayload(error);
    if (data) {
      const backendMessage =
        data.message || data.error?.message || data.detail || data.msg;
      const backendCode =
        data.errorCode || data.error?.code || data.code;
      const fieldErrors = extractFieldErrors(data);

      if (status >= 500) {
        normalizedError.message =
          backendMessage && !/stack|mongodb|mongoose|syntaxerror|referenceerror/i.test(backendMessage)
            ? backendMessage
            : "A server error occurred. Please try again later.";
      } else if (backendMessage) {
        normalizedError.message = backendMessage;
      }

      if (backendCode) {
        normalizedError.errorCode = backendCode;
      }
      if (fieldErrors) {
        normalizedError.fieldErrors = fieldErrors;
      }
    } else if (error.message && status < 500) {
      normalizedError.message = error.message;
    }

    return Promise.reject(normalizedError);
  }
);

export default apiClient;
