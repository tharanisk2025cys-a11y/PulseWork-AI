import axios from "axios";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api"
).replace(/\/+$/, "");

const API = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    Accept: "application/json",
  },
});

/* ======================================
   Attach JWT to API Requests
====================================== */

API.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("token");

    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

/* ======================================
   Handle API Responses
====================================== */

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const publicPaths = [
        "/",
        "/login",
        "/signup",
        "/forgot-password",
      ];

      if (!publicPaths.includes(window.location.pathname)) {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");
      }
    }

    return Promise.reject(error);
  }
);

export default API;