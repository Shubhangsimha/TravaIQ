// TRIPMAVEN API Configuration
// Centralized API base URL for frontend API calls
// Falls back to local dev server if not provided
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") ||
  (window?.location?.protocol === "http:" && window?.location?.hostname === "localhost"
    ? "http://localhost:5000"
    : "https://tripmaven-backend.onrender.com");
