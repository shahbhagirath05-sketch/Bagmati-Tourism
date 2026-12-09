import { useState } from "react";
import Container from "../layout/Container";
import Card from "../ui/Card";
import Button from "../ui/Button";
import Alert from "../ui/Alert";

export default function StayExplorer({ stays, activeDistrict, searchKeyword }) {
  const [bookingStay, setBookingStay] = useState(null);
  const [bookedMessage, setBookedMessage] = useState("");

  const filtered = stays.filter((s) => {
    const matchesDistrict =
      activeDistrict === "all" || s.district === activeDistrict;
    const q = searchKeyword.trim().toLowerCase();
    const matchesSearch =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.districtLabel.toLowerCase().includes(q) ||
      s.type.toLowerCase().includes(q);
    return matchesDistrict && matchesSearch;
  });

  function handleReserve(e) {
    e.preventDefault();
    setBookedMessage(
      `Reservation request confirmed for ${bookingStay.name}!`
    );
  }

  return (
    <section id="stays" className="scroll-mt-16 bg-slate-50 py-14 sm:py-16">
      <Container>
        <div className="text-center">
          <p className="text-sm font-bold uppercase tracking-wider text-brand-600">
            Where to Stay
          </p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
            Hotels, Eco-Resorts &amp; Mountain Lodges
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-slate-600">
            Handpicked heritage hotels in Kathmandu, sunrise resorts in
            Nagarkot, alpine teahouses in Langtang, and Chitwan safari lodges.
          </p>
        </div>

        {filtered.length === 0 ? (
          <Card className="mt-8 text-center">
            <h3 className="text-lg font-semibold text-slate-900">
              No stays found matching your search
            </h3>
            <p className="mt-1 text-slate-600">
              Try clearing your search keyword or selecting another district.
            </p>
          </Card>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((stay) => (
            <Card key={stay.id} className="flex flex-col overflow-hidden p-0">
              <div className="relative h-44 w-full overflow-hidden">
                <img
                  src={stay.image}
                  alt={stay.name}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-3 top-3 rounded-full bg-slate-900/80 px-3 py-1 text-xs font-semibold text-white">
                  {stay.districtLabel}
                </span>
                <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-slate-900">
                  ★ {stay.rating}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <span className="w-fit rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                  {stay.type}
                </span>
                <h3 className="mt-2 text-lg font-bold text-slate-900">
                  {stay.name}
                </h3>
                <p className="mt-1 flex-1 text-sm text-slate-600">
                  {stay.desc}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {stay.amenities.map((a) => (
                    <span
                      key={a}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
                    >
                      {a}
                    </span>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-lg font-extrabold text-brand-600">
                    ${stay.pricePerNight}{" "}
                    <span className="text-xs font-normal text-slate-500">
                      / night
                    </span>
                  </span>
                  <Button
                    onClick={() => {
                      setBookingStay(stay);
                      setBookedMessage("");
                    }}
                    className="text-sm"
                  >
                    Book Room
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
        )}
      </Container>

      {bookingStay && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          onClick={() => setBookingStay(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">
                Book {bookingStay.name}
              </h3>
              <button
                type="button"
                onClick={() => setBookingStay(null)}
                className="rounded-lg px-2 py-1 text-lg font-bold text-slate-500 hover:bg-slate-100"
              >
                ×
              </button>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              {bookingStay.districtLabel} • ${bookingStay.pricePerNight} / night
            </p>

            {bookedMessage ? (
              <div className="mt-4 space-y-4">
                <Alert type="success">{bookedMessage}</Alert>
                <Button
                  className="w-full"
                  onClick={() => setBookingStay(null)}
                >
                  Done
                </Button>
              </div>
            ) : (
              <form onSubmit={handleReserve} className="mt-4 space-y-4">
                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Check-in Date
                  </label>
                  <input
                    type="date"
                    required
                    className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 px-3"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Check-out Date
                  </label>
                  <input
                    type="date"
                    required
                    className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 px-3"
                  />
                </div>
                <Button type="submit" className="w-full">
                  Confirm Reservation
                </Button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
