
// Central API configuration
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");
export const BACKEND_URL_DISPLAY = API_BASE_URL || "http://localhost:3000 (via Vite proxy)";

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

// JWT token management
export function getToken() {
  return localStorage.getItem("token");
}

export function saveToken(token) {
  localStorage.setItem("token", token);
}

export function clearToken() {
  localStorage.removeItem("token");
}

// Decode current user payload from stored JWT (client-side display only)
export function getCurrentUser() {
  const token = getToken();
  if (!token) return null;

  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const payload = JSON.parse(atob(padded));
    return {
      id: payload?.id ?? null,
      email: typeof payload?.email === "string" ? payload.email : "",
    };
  } catch {
    return null;
  }
}

// Safely parse JSON response
async function parseJsonSafe(response) {
  const text = await response.text();

  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

// Central request function
export async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = getToken();

  const config = {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  };

  let response;

  try {
    response = await fetch(url, config);
  } catch {
    throw new ApiError(
      "Cannot connect to the backend server at http://localhost:3000. Please ensure Express and PostgreSQL are running.",
      0
    );
  }

  const data = await parseJsonSafe(response);

  if (!response.ok) {
    const message =
      data?.message || `Request failed with status ${response.status}`;

    if (response.status === 401 && token) {
      clearToken();
      window.dispatchEvent(new Event("auth:logout"));
    }

    throw new ApiError(message, response.status);
  }

  return data;
}

// Get all notes
export async function getNotes() {
  const data = await request("/notes", { method: "GET" });
  return Array.isArray(data) ? data : [];
}

// Get a particular note
export async function getNoteById(id) {
  return request(`/notes/${encodeURIComponent(id)}`, {
    method: "GET",
  });
}

// Create note
export async function createNote({ title, content }) {
  return request("/notes", {
    method: "POST",
    body: JSON.stringify({ title, content }),
  });
}

// Update note
export async function updateNote(id, { title, content }) {
  const trimmedTitle = title.trim();
  const trimmedContent = content.trim();

  try {
    const result = await request(`/notes/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify({
        title: trimmedTitle,
        content: trimmedContent,
      }),
    });

    if (result && typeof result.id !== "undefined") {
      return result;
    }

    return {
      id: Number(id),
      title: trimmedTitle,
      content: trimmedContent,
    };
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      try {
        const verifiedNote = await getNoteById(id);

        if (
          verifiedNote &&
          verifiedNote.title === trimmedTitle &&
          verifiedNote.content === trimmedContent
        ) {
          return verifiedNote;
        }
      } catch {
        throw err;
      }
    }

    throw err;
  }
}

// Delete note
export async function deleteNote(id) {
  return request(`/notes/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

// Summarize note with AI
export async function summarizeNoteById(id) {
  return request(`/notes/${encodeURIComponent(id)}/summarize`, {
    method: "POST",
  });
}

// Login
export async function loginUser(email, password) {
  const data = await request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  if (data.token) {
    saveToken(data.token);
    window.dispatchEvent(new Event("auth:login"));
  }

  return data;
}

// Register
export async function registerUser(email, password) {
  const data = await request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  if (data.token) {
    saveToken(data.token);
    window.dispatchEvent(new Event("auth:login"));
  }

  return data;
}
