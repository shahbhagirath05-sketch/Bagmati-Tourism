import { api } from "./client";

export function getItineraries() {
  return api("/itineraries");
}

export function saveItinerary(payload) {
  return api("/itineraries", { method: "POST", body: payload });
}

export function updateItinerary(id, payload) {
  return api(`/itineraries/${id}`, { method: "PUT", body: payload });
}

export function deleteItinerary(id) {
  return api(`/itineraries/${id}`, { method: "DELETE" });
}
