import { Router } from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { uploadReviewPhoto } from "../middleware/upload.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";
import {
  getReviews,
  addReview,
  editReview,
  removeReview,
} from "../controllers/reviewController.js";

const router = Router();

router.get("/", getReviews);
router.get("/manage", protect, authorize("admin"), getReviews);
router.post("/", protect, uploadReviewPhoto, checkFileSignature, addReview);
router.put("/:id", protect, uploadReviewPhoto, checkFileSignature, editReview);
router.delete("/:id", protect, removeReview);

export default router;
