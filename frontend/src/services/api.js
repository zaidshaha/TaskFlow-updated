const API_BASE_URL = (
  import.meta.env.VITE_API_URL || ""
).replace(/\/+$/, "");

const API_ROOT = `${API_BASE_URL}/api`;

export function getToken() {
  return localStorage.getItem("taskflow_token");
}

export async function apiRequest(path, options = {}) {
  const token = getToken();
  const headers = { ...(options.body ? { "Content-Type": "application/json" } : {}), ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API_ROOT}${path}`, { ...options, headers });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem("taskflow_token");
      localStorage.removeItem("taskflow_user");
      window.dispatchEvent(new Event("taskflow:unauthorized"));
    }
    throw new Error(data.message || "Something went wrong. Please try again.");
  }
  return data;
}
