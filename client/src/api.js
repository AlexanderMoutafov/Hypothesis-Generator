// Thin API client for the hypothesis tracker backend.
const BASE = "/api";

async function json(res) {
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  getMeta: () => fetch(`${BASE}/meta`).then(json),
  list: () => fetch(`${BASE}/hypotheses`).then(json),
  create: (body) =>
    fetch(`${BASE}/hypotheses`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body || {}),
    }).then(json),
  update: (id, patch) =>
    fetch(`${BASE}/hypotheses/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    }).then(json),
  remove: (id) =>
    fetch(`${BASE}/hypotheses/${id}`, { method: "DELETE" }).then(json),
};
