import { Router } from "express";
import {
  listMyItineraries,
  saveMyItinerary,
  updateMyItinerary,
  removeMyItinerary,
} from "../controllers/itineraryController.js";

const router = Router();

router.get("/", listMyItineraries);
router.post("/", saveMyItinerary);
router.put("/:id", updateMyItinerary);
router.delete("/:id", removeMyItinerary);

export default router;
