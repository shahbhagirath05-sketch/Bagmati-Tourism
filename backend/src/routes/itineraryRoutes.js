import { Router } from "express";
import {
  listMyItineraries,
  saveMyItinerary,
  removeMyItinerary,
} from "../controllers/itineraryController.js";

const router = Router();

router.get("/", listMyItineraries);
router.post("/", saveMyItinerary);
router.delete("/:id", removeMyItinerary);

export default router;
