import { AppError } from "../utils/AppError.js";
import {
  getUserItineraries,
  createSavedItinerary,
  deleteSavedItinerary,
} from "../models/itineraryModel.js";

export async function listMyItineraries(req, res) {
  const itineraries = await getUserItineraries(req.userId);
  res.json({ itineraries });
}

export async function saveMyItinerary(req, res) {
  const { title, totalDays, items } = req.body ?? {};
  if (typeof title !== "string" || title.trim().length < 2) {
    throw new AppError("Itinerary title must be at least 2 characters", 400);
  }
  const days = Number(totalDays) || 3;
  if (!Array.isArray(items)) {
    throw new AppError("Itinerary items must be an array", 400);
  }
  const saved = await createSavedItinerary(req.userId, title.trim(), days, items);
  res.status(201).json({ message: "Itinerary saved", itinerary: saved });
}

export async function removeMyItinerary(req, res) {
  const id = Number(req.params.id);
  const deleted = await deleteSavedItinerary(id, req.userId);
  if (!deleted) {
    throw new AppError("Itinerary not found", 404);
  }
  res.json({ message: "Itinerary deleted", id: deleted.id });
}
