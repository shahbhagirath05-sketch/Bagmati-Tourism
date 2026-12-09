import { useState } from "react";
import Container from "../layout/Container";
import Card from "../ui/Card";
import Button from "../ui/Button";
import Alert from "../ui/Alert";

export default function GuideDirectory({ guides }) {
  const [selectedGuide, setSelectedGuide] = useState(null);
  const [bookedMsg, setBookedMsg] = useState("");

  function handleBook(e) {
    e.preventDefault();
    setBookedMsg(`Booking voucher confirmed for ${selectedGuide.name}!`);
  }

  return (
    <section id="guides" className="scroll-mt-16 bg-slate-50 py-14 sm:py-16">
      <Container>
        <div className="text-center">
          <p className="text-sm font-bold uppercase tracking-wider text-brand-600">
            Verified Local Experts
          </p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
            Licensed Tourist Guides
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-slate-600">
            Connect with multilingual guides specializing in Himalayan treks,
            Newari heritage, wildlife safaris, and adventure sports.
          </p>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {guides.map((guide) => (
            <Card key={guide.id} className="flex flex-col text-center">
              <img
                src={guide.avatar}
                alt={guide.name}
                className="mx-auto h-20 w-20 rounded-full border-2 border-brand-600 object-cover"
              />
              <h3 className="mt-4 text-lg font-bold text-slate-900">
                {guide.name}
              </h3>
              <p className="text-xs font-semibold text-brand-600">
                {guide.title}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {guide.district} • ★ {guide.rating} ({guide.reviewsCount})
              </p>

              <div className="mt-3 flex flex-wrap justify-center gap-1">
                {guide.languages.map((lang) => (
                  <span
                    key={lang}
                    className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600"
                  >
                    {lang}
                  </span>
                ))}
              </div>

              <p className="mt-auto pt-4 text-xl font-extrabold text-slate-900">
                ${guide.pricePerDay}{" "}
                <span className="text-xs font-normal text-slate-500">/ day</span>
              </p>
              <Button
                className="mt-3 w-full text-sm"
                onClick={() => {
                  setSelectedGuide(guide);
                  setBookedMsg("");
                }}
              >
                Book Guide
              </Button>
            </Card>
          ))}
        </div>
      </Container>

      {selectedGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          onClick={() => setSelectedGuide(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">
                Book {selectedGuide.name}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedGuide(null)}
                className="rounded-lg px-2 py-1 text-lg font-bold text-slate-500 hover:bg-slate-100"
              >
                ×
              </button>
            </div>
            <p className="mt-2 text-sm text-slate-600">{selectedGuide.bio}</p>

            {bookedMsg ? (
              <div className="mt-4 space-y-4">
                <Alert type="success">{bookedMsg}</Alert>
                <Button
                  className="w-full"
                  onClick={() => setSelectedGuide(null)}
                >
                  Done
                </Button>
              </div>
            ) : (
              <form onSubmit={handleBook} className="mt-4 space-y-4">
                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Trip Start Date
                  </label>
                  <input
                    type="date"
                    required
                    className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 px-3"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Number of Days
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    defaultValue="3"
                    required
                    className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 px-3"
                  />
                </div>
                <Button type="submit" className="w-full">
                  Confirm Guide Booking
                </Button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
