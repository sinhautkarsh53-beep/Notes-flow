import { request } from "./api";

export async function getDrawings() {
  const data = await request("/drawings", { method: "GET" });
  return Array.isArray(data) ? data : [];
}

export async function getDrawingById(id) {
  return request(`/drawings/${encodeURIComponent(id)}`, { method: "GET" });
}

export async function createDrawing({ title, strokes }) {
  return request("/drawings", {
    method: "POST",
    body: JSON.stringify({ title: title.trim(), strokes }),
  });
}

export async function updateDrawing(id, { title, strokes }) {
  return request(`/drawings/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify({ title: title.trim(), strokes }),
  });
}

export async function deleteDrawing(id) {
  return request(`/drawings/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
