import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://127.0.0.1:8000" : ""),
  timeout: 120000,
});

export function getErrorMessage(error) {
  return error.response?.data?.detail || error.message || "Something went wrong. Please try again.";
}
