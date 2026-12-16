import { AppError } from "../utils/AppError.js";
import {
  getUserItineraries,
  getAllItineraries,
  findItineraryById,
  createSavedItinerary,
  updateSavedItinerary,
  deleteSavedItinerary,
} from "../models/itineraryModel.js";

export async function listMyItineraries(req, res) {
  if (req.user?.role === "admin" && req.query.scope === "all") {
    const itineraries = await getAllItineraries();
    return res.json({ itineraries });
  }
  const itineraries = await getUserItineraries(req.userId);
  res.json({ itineraries });
}

export async function saveMyItinerary(req, res) {
  const { title, totalDays, items } = req.body ?? {};
  if (typeof title !== "string" || title.trim().length < 2) {
    throw new AppError("Itinerary title must be at least 2 characters", 400);
  }
  const days = Number(totalDays);
  if (!Number.isInteger(days) || days < 1 || days > 30) {
    throw new AppError("Total days must be a whole number from 1 to 30", 400);
  }
  if (!Array.isArray(items)) {
    throw new AppError("Itinerary items must be an array", 400);
  }
  const saved = await createSavedItinerary(req.userId, title.trim(), days, items);
  res.status(201).json({ message: "Itinerary saved", itinerary: saved });
}

export async function updateMyItinerary(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid itinerary ID", 400);
  }

  const existing = await findItineraryById(id);
  if (!existing) {
    throw new AppError("Itinerary not found", 404);
  }
  if (req.user?.role !== "admin" && existing.user_id !== req.userId) {
    throw new AppError("You do not have permission to update this itinerary", 403);
  }

  const { title, totalDays, items } = req.body ?? {};
  if (typeof title !== "string" || title.trim().length < 2) {
    throw new AppError("Itinerary title must be at least 2 characters", 400);
  }
  const days = Number(totalDays);
  if (!Number.isInteger(days) || days < 1 || days > 30) {
    throw new AppError("Total days must be a whole number from 1 to 30", 400);
  }
  const nextItems = Array.isArray(items) ? items : existing.items;

  const updated = await updateSavedItinerary(id, title.trim(), days, nextItems);
  res.json({ message: "Itinerary updated", itinerary: updated });
}

export async function removeMyItinerary(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid itinerary ID", 400);
  }

  const existing = await findItineraryById(id);
  if (!existing) {
    throw new AppError("Itinerary not found", 404);
  }
  if (req.user?.role !== "admin" && existing.user_id !== req.userId) {
    throw new AppError("You do not have permission to delete this itinerary", 403);
  }

  const deleted = await deleteSavedItinerary(id);
  res.json({ message: "Itinerary deleted", id: deleted.id });
}
