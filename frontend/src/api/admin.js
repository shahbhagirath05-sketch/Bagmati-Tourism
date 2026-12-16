import { api } from "./client";

export function listUsers() {
  return api("/admin/users");
}

export function updateUserRole(id, role) {
  return api(`/admin/users/${id}/role`, { method: "PUT", body: { role } });
}
