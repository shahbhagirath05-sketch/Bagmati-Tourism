import { AppError } from "../utils/AppError.js";
import { removeUpload } from "../utils/files.js";
import {
  listReviews,
  findReviewById,
  createReview,
  updateReview,
  deleteReview,
} from "../models/reviewModel.js";

const VALID_STATUSES = ["published", "featured", "hidden"];

export async function getReviews(req, res) {
  const isAdmin = req.user?.role === "admin";
  const mineOnly = req.query.mine === "true" && req.user;
  const reviews = await listReviews({
    destinationSlug:
      typeof req.query.destinationSlug === "string" && req.query.destinationSlug.trim()
        ? req.query.destinationSlug.trim()
        : undefined,
    userId: mineOnly ? req.user.id : undefined,
    includeHidden: isAdmin && req.query.scope === "all",
  });
  res.json({ reviews });
}

export async function addReview(req, res) {
  const uploadedRelative = req.file ? `reviews/${req.file.filename}` : null;
  try {
    const destinationSlug =
      typeof req.body?.destinationSlug === "string" ? req.body.destinationSlug.trim() : "";
    const destinationName =
      typeof req.body?.destinationName === "string" ? req.body.destinationName.trim() : "";
    const district =
      typeof req.body?.district === "string" && req.body.district.trim()
        ? req.body.district.trim()
        : "kathmandu";
    const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
    const comment = typeof req.body?.comment === "string" ? req.body.comment.trim() : "";
    const rating = Number(req.body?.rating);

    if (!destinationSlug || !destinationName) {
      throw new AppError("Select a destination to review", 400);
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new AppError("Rating must be a whole number between 1 and 5", 400);
    }
    if (title.length < 3 || title.length > 140) {
      throw new AppError("Review headline must be 3 to 140 characters", 400);
    }
    if (comment.length < 10 || comment.length > 1500) {
      throw new AppError("Review story must be 10 to 1500 characters", 400);
    }

    const review = await createReview({
      userId: req.user.id,
      destinationSlug,
      destinationName,
      district,
      rating,
      title,
      comment,
      photoPath: uploadedRelative,
    });
    res.status(201).json({ message: "Review published", review });
  } catch (err) {
    if (uploadedRelative) await removeUpload(uploadedRelative);
    throw err;
  }
}

export async function editReview(req, res) {
  const uploadedRelative = req.file ? `reviews/${req.file.filename}` : null;
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      throw new AppError("Invalid review ID", 400);
    }

    const existing = await findReviewById(id);
    if (!existing) {
      throw new AppError("Review not found", 404);
    }

    const isAdmin = req.user.role === "admin";
    if (existing.user_id !== req.user.id && !isAdmin) {
      throw new AppError("Not authorized to edit this review", 403);
    }

    const title =
      typeof req.body?.title === "string" ? req.body.title.trim() : existing.title;
    const comment =
      typeof req.body?.comment === "string" ? req.body.comment.trim() : existing.comment;
    const rating =
      req.body?.rating !== undefined ? Number(req.body.rating) : existing.rating;

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new AppError("Rating must be a whole number between 1 and 5", 400);
    }
    if (title.length < 3 || title.length > 140) {
      throw new AppError("Review headline must be 3 to 140 characters", 400);
    }
    if (comment.length < 10 || comment.length > 1500) {
      throw new AppError("Review story must be 10 to 1500 characters", 400);
    }

    let nextStatus = existing.status;
    if (isAdmin && typeof req.body?.status === "string" && VALID_STATUSES.includes(req.body.status)) {
      nextStatus = req.body.status;
    }

    const review = await updateReview(id, {
      destinationSlug:
        typeof req.body?.destinationSlug === "string" && req.body.destinationSlug.trim()
          ? req.body.destinationSlug.trim()
          : null,
      destinationName:
        typeof req.body?.destinationName === "string" && req.body.destinationName.trim()
          ? req.body.destinationName.trim()
          : null,
      district:
        typeof req.body?.district === "string" && req.body.district.trim()
          ? req.body.district.trim()
          : null,
      rating,
      title,
      comment,
      photoPath: uploadedRelative,
      status: nextStatus,
    });

    if (uploadedRelative && existing.photo_path && existing.photo_path !== uploadedRelative) {
      await removeUpload(existing.photo_path);
    }

    res.json({ message: "Review updated", review });
  } catch (err) {
    if (uploadedRelative) await removeUpload(uploadedRelative);
    throw err;
  }
}

export async function removeReview(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid review ID", 400);
  }
  const existing = await findReviewById(id);
  if (!existing) {
    throw new AppError("Review not found", 404);
  }
  if (existing.user_id !== req.user.id && req.user.role !== "admin") {
    throw new AppError("Not authorized to delete this review", 403);
  }
  const deleted = await deleteReview(id);
  if (deleted?.photo_path) {
    await removeUpload(deleted.photo_path);
  }
  res.json({ message: "Review removed", review: deleted });
}
