import { Router } from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import {
  getAllDestinations,
  getDestinationById,
  addDestination,
  editDestination,
  removeDestination,
} from "../controllers/destinationController.js";

const router = Router();

// Public retrieve endpoints
router.get("/", getAllDestinations);
router.get("/:id", getDestinationById);

// RBAC-protected write endpoints (guide & admin can create/update; admin only can delete)
router.post("/", protect, authorize("guide", "admin"), addDestination);
router.put("/:id", protect, authorize("guide", "admin"), editDestination);
router.delete("/:id", protect, authorize("admin"), removeDestination);

export default router;
