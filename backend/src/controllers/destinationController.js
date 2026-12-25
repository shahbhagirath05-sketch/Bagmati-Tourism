import { AppError } from "../utils/AppError.js";
import { DISTRICTS } from "../data/bagmatiData.js";
import { validateDestination } from "../utils/validator.js";
import { removeUpload } from "../utils/files.js";
import {
  listDestinations,
  findDestinationById,
  createDestination,
  updateDestination,
  deleteDestination,
} from "../models/destinationModel.js";

function normalizePayload(body) {
  const districtObj = DISTRICTS.find((d) => d.id === body.district);
  const highlights = Array.isArray(body.highlights)
    ? body.highlights.map((h) => String(h).trim()).filter(Boolean)
    : typeof body.highlights === "string"
      ? body.highlights
          .split(",")
          .map((h) => h.trim())
          .filter(Boolean)
      : [];

  const parsedRating = Number(body.rating);
  const rating =
    Number.isFinite(parsedRating) && parsedRating >= 1 && parsedRating <= 5
      ? Number(parsedRating.toFixed(1))
      : 4.8;

  return {
    name: body.name.trim(),
    district: body.district.trim(),
    districtName:
      (typeof body.districtName === "string" && body.districtName.trim()) ||
      districtObj?.name ||
      body.district.trim(),
    category: body.category.trim(),
    rating,
    image:
      typeof body.image === "string" && body.image.trim()
        ? body.image.trim()
        : "/images/bagmati-hero.jpg",
    shortDesc: body.shortDesc.trim(),
    fullDesc:
      typeof body.fullDesc === "string" && body.fullDesc.trim()
        ? body.fullDesc.trim()
        : body.shortDesc.trim(),
    highlights: highlights.slice(0, 10),
    howToGetThere:
      typeof body.howToGetThere === "string" ? body.howToGetThere.trim() : "",
    bestTime:
      typeof body.bestTime === "string" && body.bestTime.trim()
        ? body.bestTime.trim()
        : "Year-round",
    entryFee:
      typeof body.entryFee === "string" && body.entryFee.trim()
        ? body.entryFee.trim()
        : "Free",
    duration:
      typeof body.duration === "string" && body.duration.trim()
        ? body.duration.trim()
        : "Half Day",
    location:
      typeof body.location === "string" && body.location.trim()
        ? body.location.trim()
        : districtObj?.name || body.district.trim(),
    googleMapQuery:
      typeof body.googleMapQuery === "string" && body.googleMapQuery.trim()
        ? body.googleMapQuery.trim()
        : `${body.name.trim()}+Bagmati+Nepal`,
  };
}

export async function getAllDestinations(req, res) {
  const destinations = await listDestinations(req.query);
  res.json({ destinations });
}

export async function getDestinationById(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid destination ID", 400);
  }
  const destination = await findDestinationById(id);
  if (!destination) {
    throw new AppError("Destination not found", 404);
  }
  res.json({ destination });
}

function toRelativeUpload(urlOrPath) {
  if (typeof urlOrPath !== "string") return "";
  if (urlOrPath.startsWith("/uploads/destinations/")) {
    return urlOrPath.slice("/uploads/".length);
  }
  return "";
}

export async function addDestination(req, res) {
  const uploadedRelative = req.file ? `destinations/${req.file.filename}` : "";
  try {
    const error = validateDestination(req.body);
    if (error) {
      throw new AppError(error, 400);
    }
    const payload = normalizePayload({
      ...req.body,
      image: uploadedRelative ? `/uploads/${uploadedRelative}` : req.body.image,
    });
    const destination = await createDestination(payload, req.user.id);
    res.status(201).json({ message: "Destination created", destination });
  } catch (err) {
    if (uploadedRelative) {
      await removeUpload(uploadedRelative);
    }
    throw err;
  }
}

export async function editDestination(req, res) {
  const uploadedRelative = req.file ? `destinations/${req.file.filename}` : "";
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      throw new AppError("Invalid destination ID", 400);
    }
    const existing = await findDestinationById(id);
    if (!existing) {
      throw new AppError("Destination not found", 404);
    }
    const error = validateDestination(req.body);
    if (error) {
      throw new AppError(error, 400);
    }
    const nextImage = uploadedRelative
      ? `/uploads/${uploadedRelative}`
      : req.body.image || existing.image;
    const payload = normalizePayload({
      ...req.body,
      image: nextImage,
    });
    const destination = await updateDestination(id, payload);

    if (uploadedRelative && existing.image && existing.image !== nextImage) {
      const oldRelative = toRelativeUpload(existing.image);
      if (oldRelative) await removeUpload(oldRelative);
    }

    res.json({ message: "Destination updated", destination });
  } catch (err) {
    if (uploadedRelative) {
      await removeUpload(uploadedRelative);
    }
    throw err;
  }
}

export async function removeDestination(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid destination ID", 400);
  }
  const existing = await findDestinationById(id);
  const deleted = await deleteDestination(id);
  if (!deleted) {
    throw new AppError("Destination not found", 404);
  }
  const oldRelative = toRelativeUpload(existing?.image);
  if (oldRelative) await removeUpload(oldRelative);
  res.json({ message: "Destination deleted", destination: deleted });
}
