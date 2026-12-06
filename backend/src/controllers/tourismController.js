import {
  DISTRICTS,
  CATEGORIES,
  DESTINATIONS,
  ACCOMMODATIONS,
  CULINARY,
  GUIDES,
  ITINERARY_TEMPLATES,
  WEATHER_DATA,
} from "../data/bagmatiData.js";

export function getOverview(req, res) {
  res.json({
    province: "Bagmati Pradesh (Province No. 3)",
    districtsCount: 13,
    destinationsCount: DESTINATIONS.length,
    staysCount: ACCOMMODATIONS.length,
    guidesCount: GUIDES.length,
  });
}

export function getDistricts(req, res) {
  res.json(DISTRICTS);
}

export function getDestinations(req, res) {
  const { district, category, search } = req.query;
  const filtered = DESTINATIONS.filter((item) => {
    const matchDistrict = !district || district === "all" || item.district === district;
    const matchCategory = !category || category === "all" || item.category === category;
    const q = typeof search === "string" ? search.trim().toLowerCase() : "";
    const matchSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.districtName.toLowerCase().includes(q) ||
      item.shortDesc.toLowerCase().includes(q);
    return matchDistrict && matchCategory && matchSearch;
  });
  res.json(filtered);
}

export function getStays(req, res) {
  const { district } = req.query;
  const filtered = ACCOMMODATIONS.filter(
    (s) => !district || district === "all" || s.district === district
  );
  res.json(filtered);
}

export function getFoods(req, res) {
  const { district } = req.query;
  const filtered = CULINARY.filter(
    (f) => !district || district === "all" || f.district === district
  );
  res.json(filtered);
}

export function getGuides(req, res) {
  res.json(GUIDES);
}

export function getTemplates(req, res) {
  res.json(ITINERARY_TEMPLATES);
}

export function getWeather(req, res) {
  res.json(WEATHER_DATA);
}

export function getCategories(req, res) {
  res.json(CATEGORIES);
}
