import type { AuthResponse, Bookmark, UserSettings } from "../types";

// In development, proxy /api to localhost:3001 via Vite
// In production, use VITE_API_URL pointing to the backend Vercel URL
const BASE = import.meta.env.VITE_API_URL || "/api";

function getToken(): string | null {
  return localStorage.getItem("token");
}

function setToken(token: string) {
  localStorage.setItem("token", token);
}

function removeToken() {
  localStorage.removeItem("token");
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE}${path}`, { ...options, headers });

  if (res.status === 401) {
    removeToken();
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }

  // Handle empty responses safely
  const text = await res.text();
  let data: any;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(`Invalid response: ${text || "(empty)"}`);
  }

  if (!res.ok) {
    throw new Error(data.error || "Something went wrong");
  }
  return data as T;
}

// Auth
export const auth = {
  register: (username: string, password: string) =>
    request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),

  login: (username: string, password: string) =>
    request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),

  me: () => request<{ user: { id: string; username: string } }>("/auth/me"),

  setToken,
  removeToken,
  getToken,
};

// Bookmarks
export const bookmarks = {
  list: () =>
    request<{ bookmarks: Bookmark[] }>("/bookmarks"),

  create: (data: { title: string; url: string; description?: string; thumbnail_url?: string }) =>
    request<{ bookmark: Bookmark }>("/bookmarks", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: string, data: Partial<Bookmark>) =>
    request<{ bookmark: Bookmark }>(`/bookmarks/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    request<{ success: boolean }>(`/bookmarks/${id}`, {
      method: "DELETE",
    }),
};

// Settings
export const settings = {
  get: () =>
    request<{ settings: UserSettings | null }>("/settings"),

  update: (data: { background_type?: string; background_value?: string }) =>
    request<{ settings: UserSettings }>("/settings", {
      method: "PUT",
      body: JSON.stringify(data),
    }),
};
