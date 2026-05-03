const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export async function api(path, options = {}) {
  const token = localStorage.getItem("ttm_token");
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(data.message || "Request failed", res.status, data.details);
  }
  return data;
}

export const authApi = {
  login: (payload) => api("/api/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  signup: (payload) => api("/api/auth/signup", { method: "POST", body: JSON.stringify(payload) }),
  me: () => api("/api/auth/me")
};

export const projectsApi = {
  list: () => api("/api/projects"),
  detail: (id) => api(`/api/projects/${id}`),
  create: (payload) => api("/api/projects", { method: "POST", body: JSON.stringify(payload) }),
  update: (id, payload) => api(`/api/projects/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id) => api(`/api/projects/${id}`, { method: "DELETE" }),
  addMember: (id, payload) => api(`/api/projects/${id}/members`, { method: "POST", body: JSON.stringify(payload) }),
  removeMember: (id, userId) => api(`/api/projects/${id}/members/${userId}`, { method: "DELETE" })
};

export const tasksApi = {
  list: () => api("/api/tasks"),
  create: (payload) => api("/api/tasks", { method: "POST", body: JSON.stringify(payload) }),
  update: (id, payload) => api(`/api/tasks/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id) => api(`/api/tasks/${id}`, { method: "DELETE" }),
  status: (id, status) => api(`/api/tasks/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) })
};

export const dashboardApi = {
  get: () => api("/api/dashboard")
};
