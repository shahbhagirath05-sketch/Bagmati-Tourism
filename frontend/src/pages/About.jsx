import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { DISTRICTS } from "../data/bagmatiData";

const districtList = DISTRICTS.filter((d) => d.id !== "all");

const permits = [
  {
    name: "TIMS Card (Trekkers' Information Management System)",
    cost: "NPR 2,000 (~$15–20)",
    where: "Nepal Tourism Board (Bhrikutimandap, Kathmandu) or registered agency",
  },
  {
    name: "Langtang National Park Entry Permit",
    cost: "NPR 3,000 (Foreigners) / NPR 1,500 (SAARC)",
    where: "NTB Kathmandu or Dhunche Entry Checkpost (Rasuwa)",
  },
  {
    name: "Chitwan National Park Entry Permit",
    cost: "NPR 2,000 per day (Foreigners)",
    where: "Sauraha, Kasara, or Meghauli Park Ticket Counter",
  },
  {
    name: "Kathmandu Valley UNESCO Heritage Squares",
    cost: "NPR 200 – 1,800 per site",
    where: "On-site ticket booths at Pashupatinath, Patan, Bhaktapur & Boudha",
  },
];

export default function About() {
  return (
    <section className="min-h-[calc(100vh-8rem)] bg-slate-50 py-10 sm:py-14">
      <Container className="space-y-8">
        <div className="rounded-3xl bg-brand-600 px-6 py-10 text-white sm:px-10">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-100">
            Province No. 3 — Nepal
          </p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
            About Bagmati Pradesh
          </h1>
          <p className="mt-3 max-w-3xl text-brand-50">
            Stretching from the high Himalayan glaciers of Rasuwa and Dolakha to
            the subtropical jungles of Chitwan, Bagmati Pradesh unites Nepal&apos;s
            cultural capital, seven UNESCO World Heritage monuments, and
            world-class adventure trails.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button as={Link} to="/#destinations" variant="light">
              Explore Destinations
            </Button>
            <Button
              as={Link}
              to="/#itinerary"
              variant="outline"
              className="border-white text-white hover:bg-brand-700"
            >
              Plan Your Trip
            </Button>
          </div>
        </div>

        {/* All 13 Districts Directory */}
        <Card>
          <h2 className="text-2xl font-bold text-slate-900">
            All 13 Districts of Bagmati Pradesh
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Each district offers distinct culture, landscapes, and local
            experiences.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {districtList.map((d, idx) => (
              <div
                key={d.id}
                className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-xs font-bold text-brand-700">
                  {idx + 1}
                </span>
                <div>
                  <h3 className="font-bold text-slate-900">{d.name}</h3>
                  <p className="text-xs text-slate-600">{d.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Permits & Safety */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <h2 className="text-xl font-bold text-slate-900">
              Entry Permits &amp; Heritage Fees
            </h2>
            <div className="mt-4 space-y-3">
              {permits.map((p) => (
                <div
                  key={p.name}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                >
                  <p className="font-semibold text-slate-900">{p.name}</p>
                  <p className="mt-1 text-xs font-bold text-brand-700">
                    Fee: {p.cost}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Where: {p.where}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h2 className="text-xl font-bold text-slate-900">
              Role-Based Access &amp; Platform Guide
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              VisitNepal Bagmati supports three distinct account roles:
            </p>
            <ul className="mt-4 space-y-3 text-sm text-slate-700">
              <li className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <strong className="text-emerald-700">Traveler:</strong> Explore
                all 13 districts, create/edit/delete saved itineraries, and book
                licensed tourist guides.
              </li>
              <li className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <strong className="text-amber-700">Guide:</strong> Everything a
                traveler can do, plus publish a Guide Profile, respond to
                booking requests, and add or update destinations.
              </li>
              <li className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <strong className="text-purple-700">Admin:</strong> Full system
                access including managing user roles, deleting destinations, and
                overseeing guide bookings.
              </li>
            </ul>
          </Card>
        </div>
      </Container>
    </section>
  );
}
