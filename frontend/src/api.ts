import axios from "axios";

export const api = axios.create({
  baseURL: "http://localhost:8000", // <-- MUST BE THIS
  headers: { "Content-Type": "application/json" },
  timeout: 60000, 
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});