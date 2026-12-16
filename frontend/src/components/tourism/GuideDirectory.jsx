import { useState } from "react";
import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Card from "../ui/Card";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import Avatar from "../ui/Avatar";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";
import { createGuideBooking } from "../../api/guides";

export default function GuideDirectory({ guides }) {
  const { user } = useAuth();
  const toast = useToast();
  const [selectedGuide, setSelectedGuide] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [days, setDays] = useState(3);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [bookedMsg, setBookedMsg] = useState("");

  function openModal(guide) {
    setSelectedGuide(guide);
    setStartDate("");
    setDays(3);
    setNotes("");
    setErrorMsg("");
    setBookedMsg("");
  }

  async function handleBook(e) {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    setErrorMsg("");
    try {
      const data = await createGuideBooking({
        guideId: selectedGuide.id,
        startDate,
        days: Number(days),
        notes,
      });
      setBookedMsg(
        `Booking request sent for ${selectedGuide.name} ($${data.booking.total_cost} total). Track status in your Dashboard.`
      );
      toast(`Booking request sent to ${selectedGuide.name}!`);
    } catch (err) {
      setErrorMsg(err.message);
      toast(err.message, "error");
    } finally {
      setSubmitting(false);
    }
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
              {guide.avatar ? (
                <img
                  src={guide.avatar}
                  alt={guide.name}
                  className="mx-auto h-20 w-20 rounded-full border-2 border-brand-600 object-cover"
                />
              ) : (
                <div className="mx-auto">
                  <Avatar
                    user={{ name: guide.name, avatar_path: guide.avatar_path }}
                    size="md"
                  />
                </div>
              )}

              <div className="mt-4 flex items-center justify-center gap-1.5">
                <h3 className="text-lg font-bold text-slate-900">
                  {guide.name}
                </h3>
                {guide.isVerifiedAccount && (
                  <span
                    title="Registered guide account"
                    className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-800"
                  >
                    Live
                  </span>
                )}
              </div>

              <p className="text-xs font-semibold text-brand-600">
                {guide.title}
              </p>
              <p className="mt-1 text-xs text-slate-500">{guide.district}</p>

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
                <span className="text-xs font-normal text-slate-500">
                  / day
                </span>
              </p>
              <Button
                className="mt-3 w-full text-sm"
                onClick={() => openModal(guide)}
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
                <div className="flex gap-2">
                  <Button
                    as={Link}
                    to="/dashboard"
                    variant="outline"
                    className="flex-1"
                  >
                    View Bookings
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={() => setSelectedGuide(null)}
                  >
                    Done
                  </Button>
                </div>
              </div>
            ) : !user ? (
              <div className="mt-5 space-y-4">
                <Alert type="error">
                  Please log in to send a booking request to{" "}
                  {selectedGuide.name}.
                </Alert>
                <Button as={Link} to="/login" className="w-full">
                  Log in to book
                </Button>
              </div>
            ) : (
              <form onSubmit={handleBook} className="mt-4 space-y-4">
                <Alert type="error">{errorMsg}</Alert>
                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Trip Start Date
                  </label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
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
                    value={days}
                    onChange={(e) => setDays(e.target.value)}
                    required
                    className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 px-3"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Notes for guide (optional)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Group size, route preferences, language..."
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <p className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
                  Estimated total:{" "}
                  <strong>
                    ${(Number(days) || 0) * selectedGuide.pricePerDay} USD
                  </strong>
                </p>
                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting ? "Sending request..." : "Send Booking Request"}
                </Button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
