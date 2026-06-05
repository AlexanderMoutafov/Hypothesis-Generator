// Thin API client for the hypothesis tracker backend.
const BASE = "/api";

async function json(res) {
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  if (res.status === 204) return null;
  return res.json();
}

function resource(path) {
  return {
    list: () => fetch(`${BASE}/${path}`).then(json),
    create: (body) =>
      fetch(`${BASE}/${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body || {}),
      }).then(json),
    update: (id, patch) =>
      fetch(`${BASE}/${path}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      }).then(json),
    remove: (id) =>
      fetch(`${BASE}/${path}/${id}`, { method: "DELETE" }).then(json),
  };
}

export const api = {
  getMeta: () => fetch(`${BASE}/meta`).then(json),
  hypotheses: resource("hypotheses"),
  questions: resource("questions"),
};
