import { useState } from "react";
import Container from "../layout/Container";
import Card from "../ui/Card";
import Button from "../ui/Button";

const foodLocations = [
  { id: "all", label: "All Locations" },
  { id: "bhaktapur", label: "Bhaktapur (Juju Dhau)" },
  { id: "kathmandu", label: "Kathmandu (Samay Baji & Momo)" },
  { id: "lalitpur", label: "Patan (Yomari)" },
  { id: "rasuwa", label: "Rasuwa (Yak Cheese)" },
  { id: "chitwan", label: "Chitwan (Taas & Duck)" },
];

export default function FoodByLocation({ foods, searchKeyword }) {
  const [foodLoc, setFoodLoc] = useState("all");

  const filtered = foods.filter((f) => {
    const matchLoc = foodLoc === "all" || f.district === foodLoc;
    const q = searchKeyword.trim().toLowerCase();
    const matchSearch =
      !q ||
      f.name.toLowerCase().includes(q) ||
      f.districtName.toLowerCase().includes(q) ||
      f.desc.toLowerCase().includes(q);
    return matchLoc && matchSearch;
  });

  return (
    <section id="cuisine" className="scroll-mt-16 py-14 sm:py-16">
      <Container>
        <div className="text-center">
          <p className="text-sm font-bold uppercase tracking-wider text-brand-600">
            Authentic Taste by Location
          </p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
            Regional Foods &amp; Local Eateries
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-slate-600">
            Taste Juju Dhau in Bhaktapur, Samay Baji in Kathmandu, Yak Cheese in
            Rasuwa, and Taas in Chitwan.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {foodLocations.map((loc) => (
            <button
              key={loc.id}
              type="button"
              onClick={() => setFoodLoc(loc.id)}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                foodLoc === loc.id
                  ? "border-brand-600 bg-brand-600 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {loc.label}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((food) => (
            <Card key={food.id} className="flex flex-col overflow-hidden p-0">
              <img
                src={food.image}
                alt={food.name}
                loading="lazy"
                className="h-44 w-full object-cover"
              />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-semibold text-amber-800">
                    {food.districtName}
                  </span>
                  <span className="text-sm font-bold text-brand-600">
                    {food.price}
                  </span>
                </div>
                <h3 className="mt-2 text-lg font-bold text-slate-900">
                  {food.name}
                </h3>
                <p className="mt-1 flex-1 text-sm text-slate-600">{food.desc}</p>
                <p className="mt-3 text-xs font-medium text-slate-700">
                  Must try at: <strong>{food.mustTryAt}</strong>
                </p>
                <Button
                  as="a"
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    food.googleMapQuery || food.mustTryAt
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  variant="outline"
                  className="mt-4 w-full text-sm"
                >
                  Find on Google Maps
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}
