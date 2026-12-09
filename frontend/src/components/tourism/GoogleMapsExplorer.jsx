import { useState } from "react";
import Container from "../layout/Container";
import Card from "../ui/Card";

const mapSpots = [
  { label: "Kathmandu Valley", query: "Kathmandu+Valley+Nepal" },
  { label: "Pashupatinath", query: "Pashupatinath+Temple+Kathmandu" },
  { label: "Bhaktapur Juju Dhau", query: "Juju+Dhau+Bhaktapur+Nepal" },
  { label: "Langtang & Gosaikunda", query: "Langtang+National+Park+Nepal" },
  { label: "Chitwan Safari", query: "Chitwan+National+Park+Sauraha" },
  { label: "Kalinchowk Dolakha", query: "Kalinchowk+Bhagwati+Temple" },
  { label: "Nagarkot Viewpoint", query: "Nagarkot+Sunrise+View+Point" },
];

export default function GoogleMapsExplorer() {
  const [activeQuery, setActiveQuery] = useState(mapSpots[0].query);

  return (
    <section id="map" className="scroll-mt-16 bg-slate-50 py-14 sm:py-16">
      <Container>
        <div className="text-center">
          <p className="text-sm font-bold uppercase tracking-wider text-brand-600">
            Live Navigation
          </p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
            Google Maps Bagmati Explorer
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-slate-600">
            Switch between major Bagmati destinations and eateries to inspect
            routes directly on Google Maps.
          </p>
        </div>

        <Card className="mt-8">
          <div className="mb-4 flex gap-2 overflow-x-auto pb-2">
            {mapSpots.map((spot) => (
              <button
                key={spot.query}
                type="button"
                onClick={() => setActiveQuery(spot.query)}
                className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                  activeQuery === spot.query
                    ? "border-brand-600 bg-brand-600 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {spot.label}
              </button>
            ))}
          </div>

          <div className="h-96 w-full overflow-hidden rounded-xl border border-slate-200 sm:h-[460px]">
            <iframe
              title="Bagmati Pradesh Google Map"
              width="100%"
              height="100%"
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(
                activeQuery
              )}&t=&z=11&ie=UTF8&iwloc=&output=embed`}
              className="border-0"
            />
          </div>
        </Card>
      </Container>
    </section>
  );
}
