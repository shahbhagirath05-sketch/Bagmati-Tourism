import { api } from "./client";

export function listUsers() {
  return api("/admin/users");
}

export function createAdminUser(formData) {
  return api("/admin/users", { method: "POST", body: formData });
}

export function updateUserRole(id, role) {
  return api(`/admin/users/${id}/role`, { method: "PUT", body: { role } });
}

export function deleteAdminUser(id) {
  return api(`/admin/users/${id}`, { method: "DELETE" });
}
