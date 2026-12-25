import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import Avatar from "../components/ui/Avatar";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import {
  getItineraries,
  updateItinerary,
  deleteItinerary,
} from "../api/itineraries";
import { getMyBookings, cancelMyBooking } from "../api/guides";

function formatCreatedAt(value) {
  if (!value) return "Unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "full",
    timeStyle: "medium",
  }).format(date);
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

const roleStyles = {
  admin: "bg-purple-100 text-purple-800 border-purple-200",
  guide: "bg-amber-100 text-amber-800 border-amber-200",
  traveler: "bg-emerald-100 text-emerald-800 border-emerald-200",
};

const bookingStatusStyles = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  confirmed: "bg-emerald-100 text-emerald-800 border-emerald-200",
  declined: "bg-red-100 text-red-700 border-red-200",
  cancelled: "bg-slate-100 text-slate-600 border-slate-200",
};

export default function Dashboard() {
  const { user, isAdmin, logout } = useAuth();
  const toast = useToast();
  const [itineraries, setItineraries] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [editingItinId, setEditingItinId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDays, setEditDays] = useState(1);
  const [savingItin, setSavingItin] = useState(false);

  useEffect(() => {
    let cancelled = false;

    Promise.all([getItineraries(), getMyBookings()])
      .then(([itinData, bookingData]) => {
        if (cancelled) return;
        if (Array.isArray(itinData?.itineraries)) {
          setItineraries(itinData.itineraries);
        }
        if (Array.isArray(bookingData?.bookings)) {
          setBookings(bookingData.bookings);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || "Failed to load dashboard data");
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingData(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function startEditItinerary(itin) {
    setEditingItinId(itin.id);
    setEditTitle(itin.title || "");
    setEditDays(Number(itin.total_days) || 1);
    setError("");
    setStatusMessage("");
  }

  function cancelEditItinerary() {
    setEditingItinId(null);
    setEditTitle("");
    setEditDays(1);
  }

  async function handleSaveItinerary(e, id) {
    e.preventDefault();
    const trimmed = editTitle.trim();
    const daysNum = Number(editDays);
    if (trimmed.length < 2) {
      setError("Itinerary title must be at least 2 characters.");
      return;
    }
    if (!Number.isInteger(daysNum) || daysNum < 1 || daysNum > 30) {
      setError("Total days must be a whole number between 1 and 30.");
      return;
    }

    setSavingItin(true);
    setError("");
    setStatusMessage("");
    try {
      const data = await updateItinerary(id, {
        title: trimmed,
        totalDays: daysNum,
      });
      setItineraries((prev) =>
        prev.map((item) => (item.id === id ? data.itinerary : item))
      );
      setEditingItinId(null);
      setStatusMessage("Itinerary updated.");
      toast("Itinerary updated.", "success");
    } catch (err) {
      setError(err.message || "Unable to update itinerary");
      toast(err.message || "Unable to update itinerary", "error");
    } finally {
      setSavingItin(false);
    }
  }

  async function handleDeleteItinerary(id) {
    setError("");
    setStatusMessage("");
    try {
      await deleteItinerary(id);
      setItineraries((prev) => prev.filter((item) => item.id !== id));
      setStatusMessage("Saved itinerary removed.");
      toast("Saved itinerary removed.", "info");
    } catch (err) {
      setError(err.message || "Unable to delete itinerary");
      toast(err.message || "Unable to delete itinerary", "error");
    }
  }

  async function handleCancelBooking(id) {
    setError("");
    setStatusMessage("");
    try {
      const data = await cancelMyBooking(id);
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: data.booking.status } : b))
      );
      setStatusMessage("Guide booking cancelled.");
      toast("Guide booking cancelled.", "info");
    } catch (err) {
      setError(err.message || "Unable to cancel booking");
      toast(err.message || "Unable to cancel booking", "error");
    }
  }

  const roleKey = (user.role || "traveler").toLowerCase();
  const isGuideOrAdmin = roleKey === "guide" || isAdmin;

  return (
    <section className="min-h-[calc(100vh-8rem)] bg-slate-50 py-10 sm:py-14">
      <Container className="space-y-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to="/profile" aria-label="Edit profile picture">
              <Avatar user={user} size="md" />
            </Link>
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-brand-600">
                Traveler Dashboard
              </p>
              <h1 className="mt-1 text-3xl font-extrabold text-slate-900 sm:text-4xl">
                Namaste, {user.name}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Manage your Visit Nepal — Bagmati Pradesh profile, saved trip
                itineraries, and guide bookings.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            {isGuideOrAdmin && (
              <>
                <Button as={Link} to="/guide" variant="outline">
                  Guide Portal
                </Button>
                <Button as={Link} to="/manage/destinations" variant="outline">
                  Manage Destinations
                </Button>
              </>
            )}
            <Button as={Link} to="/documents" variant="outline">
              Permit Vault
            </Button>
            <Button as={Link} to="/destinations" variant="outline">
              Field Reviews
            </Button>
            <Button as={Link} to="/profile" variant="outline">
              Edit Profile
            </Button>
            {isAdmin && (
              <Button as={Link} to="/admin/users" variant="outline">
                Manage Users
              </Button>
            )}
            <Button as="a" href="/#itinerary" variant="outline">
              Build Itinerary
            </Button>
            <Button onClick={logout}>Log out</Button>
          </div>
        </div>

        {error && <Alert type="error">{error}</Alert>}
        {statusMessage && <Alert type="success">{statusMessage}</Alert>}

        {/* User Account Details Card */}
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <h2 className="text-xl font-bold text-slate-900">
              Account Information
            </h2>
            <span
              className={`rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wide ${
                roleStyles[roleKey] || roleStyles.traveler
              }`}
            >
              Role: {user.role || "traveler"}
            </span>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                User Name
              </p>
              <p className="mt-1.5 text-lg font-bold text-slate-900">
                {user.name}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                User Role
              </p>
              <p className="mt-1.5 text-lg font-bold capitalize text-brand-700">
                {user.role || "traveler"}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Email Address
              </p>
              <p className="mt-1.5 break-all text-base font-semibold text-slate-900">
                {user.email}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Account Created (Date &amp; Time)
              </p>
              <p className="mt-1.5 text-sm font-bold text-slate-900">
                {formatCreatedAt(user.created_at)}
              </p>
            </div>
          </div>
        </Card>

        {/* Guide Bookings */}
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                My Guide Bookings
              </h2>
              <p className="text-sm text-slate-600">
                Track booking requests sent to Bagmati tourist guides.
              </p>
            </div>
            <Button as="a" href="/#guides" variant="outline" className="text-sm">
              + Book a Guide
            </Button>
          </div>

          {loadingData ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Loading your guide bookings...
            </p>
          ) : bookings.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-slate-600">
                You have not booked any guides yet.
              </p>
              <div className="mt-4">
                <Button as="a" href="/#guides">
                  Browse Guides
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-lg font-bold text-slate-900">
                        {booking.guide_name}
                      </h3>
                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide ${
                          bookingStatusStyles[booking.status] ||
                          bookingStatusStyles.pending
                        }`}
                      >
                        {booking.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Starts {formatDate(booking.start_date)} • {booking.days}{" "}
                      day{booking.days === 1 ? "" : "s"} •{" "}
                      <strong>${booking.total_cost} USD</strong>
                    </p>
                    {booking.notes && (
                      <p className="mt-2 text-xs italic text-slate-500">
                        “{booking.notes}”
                      </p>
                    )}
                  </div>

                  {(booking.status === "pending" ||
                    booking.status === "confirmed") && (
                    <div className="mt-4 flex justify-end border-t border-slate-200 pt-3">
                      <button
                        type="button"
                        onClick={() => handleCancelBooking(booking.id)}
                        className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        Cancel Booking
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Saved Itineraries */}
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Saved Bagmati Itineraries
              </h2>
              <p className="text-sm text-slate-600">
                Trip plans saved to your PostgreSQL account from the Itinerary
                Builder.
              </p>
            </div>
            <Button as="a" href="/#itinerary" variant="outline" className="text-sm">
              + Create New Plan
            </Button>
          </div>

          {loadingData ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Loading your saved itineraries...
            </p>
          ) : itineraries.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-slate-600">
                You have not saved any itineraries yet.
              </p>
              <div className="mt-4">
                <Button as="a" href="/#itinerary">
                  Open Itinerary Builder
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {itineraries.map((itin) => {
                const itemsList = Array.isArray(itin.items) ? itin.items : [];
                return (
                  <div
                    key={itin.id}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-4"
                  >
                    {editingItinId === itin.id ? (
                      <form
                        onSubmit={(e) => handleSaveItinerary(e, itin.id)}
                        className="space-y-3"
                      >
                        <div>
                          <label className="text-xs font-semibold text-slate-700">
                            Trip Title
                          </label>
                          <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-slate-700">
                            Total Days (1–30)
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={30}
                            value={editDays}
                            onChange={(e) => setEditDays(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                          />
                        </div>
                        <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
                          <button
                            type="button"
                            onClick={cancelEditItinerary}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={savingItin}
                            className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
                          >
                            {savingItin ? "Saving..." : "Save Changes"}
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-lg font-bold text-slate-900">
                              {itin.title}
                            </h3>
                            <span className="shrink-0 rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                              {itin.total_days} Days
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-500">
                            {itemsList.length} planned spot
                            {itemsList.length === 1 ? "" : "s"} • Saved on{" "}
                            {formatCreatedAt(itin.created_at)}
                          </p>
                          {itemsList.length > 0 && (
                            <ul className="mt-3 list-disc space-y-1 pl-4 text-xs text-slate-700">
                              {itemsList.slice(0, 4).map((spot, idx) => (
                                <li key={`${itin.id}-${idx}`}>
                                  Day {spot.day || 1}: {spot.name} (
                                  {spot.districtName})
                                </li>
                              ))}
                              {itemsList.length > 4 && (
                                <li className="text-slate-500">
                                  +{itemsList.length - 4} more activities
                                </li>
                              )}
                            </ul>
                          )}
                        </div>

                        <div className="mt-4 flex justify-end gap-2 border-t border-slate-200 pt-3">
                          <button
                            type="button"
                            onClick={() => startEditItinerary(itin)}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            Edit Plan
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteItinerary(itin.id)}
                            className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                          >
                            Delete Plan
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </Container>
    </section>
  );
}
