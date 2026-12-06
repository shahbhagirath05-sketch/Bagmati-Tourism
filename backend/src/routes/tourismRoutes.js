import { Router } from "express";
import {
  getOverview,
  getDistricts,
  getCategories,
  getDestinations,
  getStays,
  getFoods,
  getGuides,
  getTemplates,
  getWeather,
} from "../controllers/tourismController.js";

const router = Router();

router.get("/overview", getOverview);
router.get("/districts", getDistricts);
router.get("/categories", getCategories);
router.get("/destinations", getDestinations);
router.get("/stays", getStays);
router.get("/foods", getFoods);
router.get("/guides", getGuides);
router.get("/templates", getTemplates);
router.get("/weather", getWeather);

export default router;
