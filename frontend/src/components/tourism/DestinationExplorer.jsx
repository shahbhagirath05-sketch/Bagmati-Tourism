import { useState } from "react";
import Container from "../layout/Container";
import Card from "../ui/Card";
import Button from "../ui/Button";
import { CATEGORIES } from "../../data/bagmatiData";

export default function DestinationExplorer({
  districts,
  destinations,
  activeDistrict,
  onDistrictChange,
  searchKeyword,
  onAddToPlan,
}) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedDest, setSelectedDest] = useState(null);

  const filtered = destinations.filter((item) => {
    const matchesDistrict =
      activeDistrict === "all" || item.district === activeDistrict;
    const matchesCategory =
      activeCategory === "all" || item.category === activeCategory;
    const q = searchKeyword.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.districtName.toLowerCase().includes(q) ||
      item.shortDesc.toLowerCase().includes(q);
    return matchesDistrict && matchesCategory && matchesSearch;
  });

  return (
    <section id="destinations" className="scroll-mt-16 py-14 sm:py-16">
      <Container>
        <div className="text-center">
          <p className="text-sm font-bold uppercase tracking-wider text-brand-600">
            Explore Bagmati Pradesh
          </p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
            Must-Visit Destinations &amp; Treasures
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-slate-600">
            Filter sacred heritage sites, Himalayan treks, wildlife safaris, and
            hill stations across all 13 Bagmati districts.
          </p>
        </div>

        {/* District Chips */}
        <div className="mt-8 flex gap-2 overflow-x-auto pb-2">
          {districts.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => onDistrictChange(d.id)}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                activeDistrict === d.id
                  ? "border-brand-600 bg-brand-600 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {d.name}
            </button>
          ))}
        </div>

        {/* Category Tabs */}
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveCategory(c.id)}
              className={`rounded-lg border px-4 py-2 text-sm font-semibold transition-colors ${
                activeCategory === c.id
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <p className="mt-4 text-center text-xs font-medium text-slate-500">
          Showing {filtered.length} destination{filtered.length === 1 ? "" : "s"}
        </p>

        {/* Destination Grid */}
        {filtered.length === 0 ? (
          <Card className="mt-4 text-center">
            <h3 className="text-lg font-semibold text-slate-900">
              No destinations found
            </h3>
            <p className="mt-1 text-slate-600">
              Try clearing your search or switching back to all experiences.
            </p>
            <div className="mt-4 flex justify-center gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setActiveCategory("all");
                  onDistrictChange("all");
                }}
              >
                Show All Bagmati Destinations
              </Button>
            </div>
          </Card>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <Card key={item.id} className="flex flex-col overflow-hidden p-0">
                <div className="relative h-48 w-full overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-slate-900/80 px-3 py-1 text-xs font-semibold text-white">
                    {item.districtName}
                  </span>
                  <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-slate-900">
                    ★ {item.rating}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-lg font-bold text-slate-900">
                    {item.name}
                  </h3>
                  <p className="mt-1 flex-1 text-sm text-slate-600">
                    {item.shortDesc}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                    <span>Duration: {item.duration}</span>
                    <span>Best: {item.bestTime}</span>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Button
                      onClick={() => setSelectedDest(item)}
                      className="flex-1 text-sm"
                    >
                      Details
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => onAddToPlan(item)}
                      className="text-sm"
                    >
                      + Plan
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Container>

      {/* Detail Modal */}
      {selectedDest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          onClick={() => setSelectedDest(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedDest.image}
              alt={selectedDest.name}
              className="h-56 w-full object-cover"
            />
            <div className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-block rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700">
                    {selectedDest.districtName}
                  </span>
                  <h3 className="mt-2 text-2xl font-bold text-slate-900">
                    {selectedDest.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDest(null)}
                  className="rounded-lg px-3 py-1 text-lg font-bold text-slate-500 hover:bg-slate-100"
                >
                  ×
                </button>
              </div>

              <p className="mt-3 text-slate-600">{selectedDest.fullDesc}</p>

              <div className="mt-4 grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
                <div>
                  <strong>Duration:</strong> {selectedDest.duration}
                </div>
                <div>
                  <strong>Best Season:</strong> {selectedDest.bestTime}
                </div>
                <div>
                  <strong>Entry Fee:</strong> {selectedDest.entryFee}
                </div>
                <div>
                  <strong>Location:</strong> {selectedDest.location}
                </div>
              </div>

              {selectedDest.howToGetThere && (
                <p className="mt-4 rounded-lg border-l-4 border-brand-600 bg-brand-50 p-3 text-sm text-slate-700">
                  <strong>How to get there:</strong>{" "}
                  {selectedDest.howToGetThere}
                </p>
              )}

              <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-slate-600">
                {selectedDest.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap gap-3">
                <Button
                  onClick={() => {
                    onAddToPlan(selectedDest);
                    setSelectedDest(null);
                  }}
                  className="flex-1"
                >
                  + Add to Itinerary
                </Button>
                <Button
                  as="a"
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    selectedDest.googleMapQuery || selectedDest.name
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  variant="outline"
                >
                  Open Google Maps
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
