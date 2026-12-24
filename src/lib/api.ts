
import axios from "axios";
import { toast } from "sonner";
import { clearSession, isSwitched, rememberPage, switchBack } from "./session";

const SESSION_ERRORS = ["Token invalid or expired", "Token missing", "User no longer exists"];


export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: false,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers = config.headers || {};
      config.headers["Authorization"] = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only a bad login ends the session. "Access denied" on one request does not.
    // Several requests can fail together: only act while their token is still the current one.
    const sentWith = String(error?.config?.headers?.Authorization ?? "").replace("Bearer ", "");
    const token = localStorage.getItem("token");
    if (SESSION_ERRORS.includes(error?.response?.data?.error)) {
      if (!token || sentWith !== token) return Promise.reject(error);
      if (isSwitched()) {
        switchBack();
      } else {
        rememberPage();
        clearSession();
        toast.error("Session expired! Please login again.");
        window.location.href = "/sign-in";
      }
    }

    console.error("API Error:", error?.response?.data || error.message);
    return Promise.reject(error);
  }
);
