// src/services/api.js
import axios from "axios";

const api = axios.create({
  baseURL: "https://api.goldbasehotel.com/api",
  timeout: 30000,
});

api.interceptors.request.use(
  (config) => {
    const token =
      sessionStorage.getItem("token") ||
      sessionStorage.getItem("access_token") ||
      localStorage.getItem("token") ||
      localStorage.getItem("access_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
