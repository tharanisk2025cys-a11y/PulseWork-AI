import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
});

// Attach per-tab JWT from sessionStorage so multiple tabs can stay logged in as different users
API.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const publicPaths = ["/", "/login", "/signup", "/forgot-password"];
      if (!publicPaths.includes(window.location.pathname)) {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");
      }
    }
    return Promise.reject(error);
  }
);

export default API;
