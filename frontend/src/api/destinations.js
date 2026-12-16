import { api } from "./client";

export function fetchDestinations(params = {}) {
  const qs = new URLSearchParams();
  if (params.district && params.district !== "all") qs.set("district", params.district);
  if (params.category && params.category !== "all") qs.set("category", params.category);
  if (params.search && params.search.trim()) qs.set("search", params.search.trim());
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return api(`/destinations${suffix}`);
}

export function createDestinationApi(payload) {
  return api("/destinations", { method: "POST", body: payload });
}

export function updateDestinationApi(id, payload) {
  return api(`/destinations/${id}`, { method: "PUT", body: payload });
}

export function deleteDestinationApi(id) {
  return api(`/destinations/${id}`, { method: "DELETE" });
}
