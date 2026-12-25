import { api } from "./client";

export function listDocuments(scope = "mine") {
  const qs = scope === "all" ? "?scope=all" : "";
  return api(`/documents${qs}`);
}

export function uploadDocumentApi(formData) {
  return api("/documents", { method: "POST", body: formData });
}

export function updateDocumentApi(id, payload) {
  return api(`/documents/${id}`, { method: "PUT", body: payload });
}

export function deleteDocumentApi(id) {
  return api(`/documents/${id}`, { method: "DELETE" });
}
