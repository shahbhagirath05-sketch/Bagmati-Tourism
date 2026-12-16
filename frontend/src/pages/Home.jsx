import { useEffect, useState } from "react";
import Hero from "../components/landing/Hero";
import Features from "../components/landing/Features";
import HowItWorks from "../components/landing/HowItWorks";
import CallToAction from "../components/landing/CallToAction";
import DestinationExplorer from "../components/tourism/DestinationExplorer";
import StayExplorer from "../components/tourism/StayExplorer";
import FoodByLocation from "../components/tourism/FoodByLocation";
import GoogleMapsExplorer from "../components/tourism/GoogleMapsExplorer";
import ItineraryBuilder from "../components/tourism/ItineraryBuilder";
import GuideDirectory from "../components/tourism/GuideDirectory";
import VisitorTools from "../components/tourism/VisitorTools";
import { useAuth } from "../hooks/useAuth";
import {
  DISTRICTS,
  DESTINATIONS,
  ACCOMMODATIONS,
  CULINARY,
  GUIDES,
  ITINERARY_TEMPLATES,
} from "../data/bagmatiData";

export default function Home() {
  const { user } = useAuth();
  const [searchKeyword, setSearchKeyword] = useState("");
  const [activeDistrict, setActiveDistrict] = useState("all");

  const [destinations, setDestinations] = useState(DESTINATIONS);
  const [stays, setStays] = useState(ACCOMMODATIONS);
  const [foods, setFoods] = useState(CULINARY);
  const [guides, setGuides] = useState(GUIDES);

  // Itinerary Builder State (initialized with 3-Day Heritage template)
  const [totalDays, setTotalDays] = useState(3);
  const [itineraryItems, setItineraryItems] = useState(() =>
    ITINERARY_TEMPLATES[0].days.map((d, idx) => ({
      id: `tpl-${idx}`,
      day: d.day,
      name: d.title,
      districtName: d.districtName,
      estCost: d.estCost,
      fullDesc: d.fullDesc,
    }))
  );

  // Optionally sync tourism catalog from Express backend if running
  useEffect(() => {
    let cancelled = false;
    async function syncFromApi() {
      try {
        const [dRes, sRes, fRes, gRes] = await Promise.all([
          fetch("/api/tourism/destinations"),
          fetch("/api/tourism/stays"),
          fetch("/api/tourism/foods"),
          fetch("/api/tourism/guides"),
        ]);
        if (!dRes.ok || !sRes.ok || !fRes.ok || !gRes.ok) return;
        const [dJson, sJson, fJson, gJson] = await Promise.all([
          dRes.json(),
          sRes.json(),
          fRes.json(),
          gRes.json(),
        ]);
        if (!cancelled) {
          setDestinations(dJson);
          setStays(sJson);
          setFoods(fJson);
          setGuides(gJson);
        }
      } catch {
        // Offline / frontend-only fallback already loaded
      }
    }
    syncFromApi();
    return () => {
      cancelled = true;
    };
  }, []);

  function handleAddDestinationToPlan(dest) {
    setItineraryItems((prev) => {
      if (prev.some((i) => i.id === dest.id)) return prev;
      return [
        ...prev,
        {
          id: dest.id,
          day: 1,
          name: dest.name,
          districtName: dest.districtName,
          estCost: 35,
          fullDesc: dest.shortDesc,
        },
      ];
    });
    const el = document.getElementById("itinerary");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }

  function handleAddCustomItem(item) {
    setItineraryItems((prev) => [
      ...prev,
      { id: `custom-${Date.now()}`, ...item },
    ]);
  }

  function handleMoveItemDay(id, delta) {
    setItineraryItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextDay = Math.min(totalDays, Math.max(1, item.day + delta));
        return { ...item, day: nextDay };
      })
    );
  }

  function handleRemoveItem(id) {
    setItineraryItems((prev) => prev.filter((item) => item.id !== id));
  }

  function handleLoadTemplate(template) {
    setTotalDays(template.days.length);
    setItineraryItems(
      template.days.map((d, idx) => ({
        id: `${template.id}-${idx}-${Date.now()}`,
        day: d.day,
        name: d.title,
        districtName: d.districtName,
        estCost: d.estCost,
        fullDesc: d.fullDesc,
      }))
    );
  }

  return (
    <>
      <Hero
        searchKeyword={searchKeyword}
        onSearchChange={setSearchKeyword}
        activeDistrict={activeDistrict}
        onDistrictChange={setActiveDistrict}
        districts={DISTRICTS}
      />
      <Features />
      <DestinationExplorer
        districts={DISTRICTS}
        destinations={destinations}
        activeDistrict={activeDistrict}
        onDistrictChange={setActiveDistrict}
        searchKeyword={searchKeyword}
        onAddToPlan={handleAddDestinationToPlan}
      />
      <StayExplorer
        stays={stays}
        activeDistrict={activeDistrict}
        searchKeyword={searchKeyword}
      />
      <FoodByLocation foods={foods} searchKeyword={searchKeyword} />
      <GoogleMapsExplorer />
      <ItineraryBuilder
        totalDays={totalDays}
        onTotalDaysChange={setTotalDays}
        items={itineraryItems}
        onAddCustomItem={handleAddCustomItem}
        onMoveItemDay={handleMoveItemDay}
        onRemoveItem={handleRemoveItem}
        onLoadTemplate={handleLoadTemplate}
        onClearAll={() => setItineraryItems([])}
        user={user}
      />
      <GuideDirectory guides={guides} />
      <VisitorTools />
      <HowItWorks />
      <CallToAction user={user} />
    </>
  );
}
