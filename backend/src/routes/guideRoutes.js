import { Router } from "express";
import { authorize } from "../middleware/authMiddleware.js";
import {
  getMyGuideProfile,
  saveMyGuideProfile,
  createBooking,
  listMyBookings,
  cancelMyBooking,
  listIncomingBookings,
  respondToBooking,
} from "../controllers/guideController.js";

const router = Router();

// Traveler bookings (any logged-in user)
router.post("/bookings", createBooking);
router.get("/bookings/mine", listMyBookings);
router.put("/bookings/:id/cancel", cancelMyBooking);

// Guide & Admin portal endpoints
router.get("/me/profile", authorize("guide", "admin"), getMyGuideProfile);
router.put("/me/profile", authorize("guide", "admin"), saveMyGuideProfile);
router.get(
  "/bookings/incoming",
  authorize("guide", "admin"),
  listIncomingBookings
);
router.put(
  "/bookings/:id/status",
  authorize("guide", "admin"),
  respondToBooking
);

export default router;
