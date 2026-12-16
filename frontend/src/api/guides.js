import { api } from "./client";

export function getMyGuideProfile() {
  return api("/guides/me/profile");
}

export function saveMyGuideProfile(payload) {
  return api("/guides/me/profile", { method: "PUT", body: payload });
}

export function getIncomingBookings() {
  return api("/guides/bookings/incoming");
}

export function updateBookingStatus(id, status) {
  return api(`/guides/bookings/${id}/status`, {
    method: "PUT",
    body: { status },
  });
}

export function createGuideBooking(payload) {
  return api("/guides/bookings", { method: "POST", body: payload });
}

export function getMyBookings() {
  return api("/guides/bookings/mine");
}

export function cancelMyBooking(id) {
  return api(`/guides/bookings/${id}/cancel`, { method: "PUT" });
}
