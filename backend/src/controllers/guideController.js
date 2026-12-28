import { AppError } from "../utils/AppError.js";
import { GUIDES } from "../data/bagmatiData.js";
import {
  getGuideProfileByUserId,
  upsertGuideProfile,
  createGuideBooking,
  getTravelerBookings,
  getGuideBookings,
  getAllGuideBookings,
  getBookingById,
  updateBookingStatus,
} from "../models/guideModel.js";

const GUIDE_RESPONSE_STATUSES = ["confirmed", "declined"];

export async function getMyGuideProfile(req, res) {
  const profile = await getGuideProfileByUserId(req.user.id);
  res.json({ profile });
}

export async function saveMyGuideProfile(req, res) {
  const { title, district, bio, languages, pricePerDay, available } =
    req.body ?? {};

  if (typeof title !== "string" || title.trim().length < 3) {
    throw new AppError("Specialty title must be at least 3 characters", 400);
  }
  if (typeof district !== "string" || district.trim().length < 2) {
    throw new AppError("District or region is required", 400);
  }
  if (typeof bio !== "string" || bio.trim().length < 10) {
    throw new AppError("Bio must be at least 10 characters", 400);
  }

  let languageList = [];
  if (Array.isArray(languages)) {
    languageList = languages
      .map((l) => (typeof l === "string" ? l.trim() : ""))
      .filter(Boolean);
  } else if (typeof languages === "string") {
    languageList = languages
      .split(",")
      .map((l) => l.trim())
      .filter(Boolean);
  }
  if (languageList.length === 0) {
    throw new AppError("List at least one language", 400);
  }

  const rate = Number(pricePerDay);
  if (!Number.isFinite(rate) || rate < 0 || rate > 10000) {
    throw new AppError("Daily rate must be between 0 and 10000 USD", 400);
  }

  const profile = await upsertGuideProfile(req.user.id, {
    title: title.trim().slice(0, 150),
    district: district.trim().slice(0, 100),
    bio: bio.trim().slice(0, 1000),
    languages: languageList.slice(0, 12),
    pricePerDay: Math.round(rate),
    available: available !== false,
  });

  res.json({ message: "Guide profile saved", profile });
}

export async function createBooking(req, res) {
  const { guideId, startDate, days, notes } = req.body ?? {};

  if (typeof guideId !== "string" || !guideId.trim()) {
    throw new AppError("Guide selection is required", 400);
  }
  if (typeof startDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
    throw new AppError("Choose a valid trip start date", 400);
  }

  const tripDays = Number(days);
  if (!Number.isInteger(tripDays) || tripDays < 1 || tripDays > 30) {
    throw new AppError("Number of days must be a whole number from 1 to 30", 400);
  }

  const trimmedId = guideId.trim();
  let guideUserId = null;
  let guideName = "";
  let pricePerDay = 0;

  if (trimmedId.startsWith("user-")) {
    const parsedUserId = Number(trimmedId.slice(5));
    if (!Number.isInteger(parsedUserId) || parsedUserId < 1) {
      throw new AppError("Guide not found", 404);
    }
    const dbGuide = await getGuideProfileByUserId(parsedUserId);
    if (!dbGuide) {
      throw new AppError("Guide not found", 404);
    }
    if (!dbGuide.available) {
      throw new AppError("This guide is currently unavailable", 400);
    }
    if (dbGuide.user_id === req.user.id) {
      throw new AppError("You cannot book yourself as a guide", 400);
    }
    guideUserId = dbGuide.user_id;
    guideName = dbGuide.name;
    pricePerDay = dbGuide.price_per_day;
  } else {
    const catalogGuide = GUIDES.find((g) => g.id === trimmedId);
    if (!catalogGuide) {
      throw new AppError("Guide not found", 404);
    }
    guideName = catalogGuide.name;
    pricePerDay = catalogGuide.pricePerDay;
  }

  const cleanNotes = typeof notes === "string" ? notes.trim().slice(0, 500) : "";

  const booking = await createGuideBooking({
    travelerId: req.user.id,
    guideRefId: trimmedId,
    guideUserId,
    guideName,
    startDate,
    days: tripDays,
    notes: cleanNotes,
    pricePerDay,
    totalCost: pricePerDay * tripDays,
  });

  res.status(201).json({
    message: `Booking request sent for ${guideName}`,
    booking,
  });
}

export async function listMyBookings(req, res) {
  const bookings = await getTravelerBookings(req.user.id);
  res.json({ bookings });
}

export async function cancelMyBooking(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid booking ID", 400);
  }

  const booking = await getBookingById(id);
  if (!booking || booking.traveler_id !== req.user.id) {
    throw new AppError("Booking not found", 404);
  }
  if (booking.status === "cancelled" || booking.status === "declined") {
    throw new AppError(`Booking is already ${booking.status}`, 400);
  }

  const updated = await updateBookingStatus(id, "cancelled");
  res.json({ message: "Booking cancelled", booking: updated });
}

export async function listIncomingBookings(req, res) {
  const bookings =
    req.user.role === "admin"
      ? await getAllGuideBookings()
      : await getGuideBookings(req.user.id);
  res.json({ bookings });
}

export async function respondToBooking(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid booking ID", 400);
  }

  const { status } = req.body ?? {};
  if (!GUIDE_RESPONSE_STATUSES.includes(status)) {
    throw new AppError("Status must be confirmed or declined", 400);
  }

  const booking = await getBookingById(id);
  if (!booking) {
    throw new AppError("Booking not found", 404);
  }
  if (req.user.role !== "admin" && booking.guide_user_id !== req.user.id) {
    throw new AppError("You do not have permission to update this booking", 403);
  }
  if (booking.status === "cancelled") {
    throw new AppError("Cannot update a booking cancelled by the traveler", 400);
  }

  const updated = await updateBookingStatus(id, status);
  res.json({
    message: `Booking ${status}`,
    booking: updated,
  });
}
