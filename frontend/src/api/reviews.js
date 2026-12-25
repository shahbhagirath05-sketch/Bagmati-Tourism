import { api } from "./client";

export function listReviews({ destinationSlug = "", mine = false } = {}) {
  const params = new URLSearchParams();
  if (destinationSlug) params.set("destinationSlug", destinationSlug);
  if (mine) params.set("mine", "true");
  const qs = params.toString();
  return api(`/reviews${qs ? `?${qs}` : ""}`);
}

export function listAdminReviews() {
  return api("/reviews/manage?scope=all");
}

export function createReviewApi(formData) {
  return api("/reviews", { method: "POST", body: formData });
}

export function updateReviewApi(id, payload) {
  return api(`/reviews/${id}`, { method: "PUT", body: payload });
}

export function deleteReviewApi(id) {
  return api(`/reviews/${id}`, { method: "DELETE" });
}
