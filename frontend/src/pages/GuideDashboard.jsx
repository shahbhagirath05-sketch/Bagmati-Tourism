import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import Input from "../components/ui/Input";
import Avatar from "../components/ui/Avatar";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import {
  getIncomingBookings,
  getMyGuideProfile,
  saveMyGuideProfile,
  updateBookingStatus,
} from "../api/guides";

const statusStyles = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  confirmed: "bg-emerald-100 text-emerald-800 border-emerald-200",
  declined: "bg-red-100 text-red-700 border-red-200",
  cancelled: "bg-slate-100 text-slate-600 border-slate-200",
};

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

export default function GuideDashboard() {
  const { user, isAdmin } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    title: "",
    district: "Kathmandu",
    languages: "English, Nepali",
    pricePerDay: "45",
    bio: "",
    available: true,
  });
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let cancelled = false;

    Promise.all([getMyGuideProfile(), getIncomingBookings()])
      .then(([profileRes, bookingsRes]) => {
        if (cancelled) return;
        const p = profileRes?.profile;
        if (p) {
          setForm({
            title: p.title || "",
            district: p.district || "Kathmandu",
            languages: Array.isArray(p.languages)
              ? p.languages.join(", ")
              : "English, Nepali",
            pricePerDay: String(p.price_per_day ?? 45),
            bio: p.bio || "",
            available: Boolean(p.available),
          });
        }
        if (Array.isArray(bookingsRes?.bookings)) {
          setBookings(bookingsRes.bookings);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function handleChange(e) {
    const { name, type, checked, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    setError("");
    setNotice("");
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await saveMyGuideProfile({
        title: form.title,
        district: form.district,
        languages: form.languages,
        pricePerDay: Number(form.pricePerDay),
        bio: form.bio,
        available: form.available,
      });
      setNotice(
        form.available
          ? "Guide profile saved and published in the Guide Directory."
          : "Guide profile saved (hidden while marked unavailable)."
      );
      toast("Guide profile saved!");
    } catch (err) {
      setError(err.message);
      toast(err.message, "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleStatus(id, status) {
    setError("");
    setNotice("");
    setUpdatingId(id);
    try {
      const data = await updateBookingStatus(id, status);
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: data.booking.status } : b))
      );
      toast(`Booking ${status}`, status === "confirmed" ? "success" : "info");
    } catch (err) {
      setError(err.message);
      toast(err.message, "error");
    } finally {
      setUpdatingId(null);
    }
  }

  const pendingCount = bookings.filter((b) => b.status === "pending").length;
  const confirmedCount = bookings.filter((b) => b.status === "confirmed").length;

  return (
    <section className="min-h-[calc(100vh-8rem)] bg-slate-50 py-10 sm:py-14">
      <Container className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar user={user} size="md" />
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-brand-600">
                Guide Portal
              </p>
              <h1 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                {isAdmin ? "Guide Management" : `Welcome, ${user.name}`}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                {isAdmin
                  ? "View all guide booking requests and manage your optional guide listing."
                  : "Manage your public guide profile and respond to traveler booking requests."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button as={Link} to="/dashboard" variant="outline">
              Traveler Dashboard
            </Button>
            <Button as="a" href="/#guides" variant="outline">
              View Public Directory
            </Button>
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card className="text-center">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Pending Requests
            </p>
            <p className="mt-1 text-3xl font-extrabold text-amber-600">
              {pendingCount}
            </p>
          </Card>
          <Card className="text-center">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Confirmed Trips
            </p>
            <p className="mt-1 text-3xl font-extrabold text-emerald-600">
              {confirmedCount}
            </p>
          </Card>
          <Card className="text-center">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Total Bookings
            </p>
            <p className="mt-1 text-3xl font-extrabold text-slate-900">
              {bookings.length}
            </p>
          </Card>
        </div>

        {error && <Alert type="error">{error}</Alert>}
        {notice && <Alert type="success">{notice}</Alert>}

        <div className="grid gap-6 lg:grid-cols-5">
          {/* Guide Profile Form */}
          <Card className="lg:col-span-2">
            <h2 className="text-xl font-bold text-slate-900">
              Your Guide Profile
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Published guides with the <strong>guide</strong> role appear
              automatically in the homepage Guide Directory.
            </p>

            {loading ? (
              <p className="py-8 text-center text-sm text-slate-500">
                Loading profile...
              </p>
            ) : (
              <form
                onSubmit={handleSaveProfile}
                className="mt-5 flex flex-col gap-4"
              >
                <Input
                  id="guide-title"
                  name="title"
                  label="Specialty Title"
                  placeholder="e.g. Langtang Trekking Specialist"
                  value={form.title}
                  onChange={handleChange}
                  required
                />
                <Input
                  id="guide-district"
                  name="district"
                  label="District / Region"
                  placeholder="e.g. Rasuwa & Kathmandu"
                  value={form.district}
                  onChange={handleChange}
                  required
                />
                <Input
                  id="guide-languages"
                  name="languages"
                  label="Languages (comma-separated)"
                  placeholder="English, Nepali, Japanese"
                  value={form.languages}
                  onChange={handleChange}
                  required
                />
                <Input
                  id="guide-rate"
                  name="pricePerDay"
                  type="number"
                  min="0"
                  max="10000"
                  label="Daily Rate (USD)"
                  value={form.pricePerDay}
                  onChange={handleChange}
                  required
                />
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="guide-bio"
                    className="text-sm font-medium text-slate-700"
                  >
                    Short Bio
                  </label>
                  <textarea
                    id="guide-bio"
                    name="bio"
                    rows={4}
                    required
                    value={form.bio}
                    onChange={handleChange}
                    placeholder="Share your experience, certifications, and favorite Bagmati routes..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
                  />
                </div>
                <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    name="available"
                    checked={form.available}
                    onChange={handleChange}
                    className="h-4 w-4 accent-brand-600"
                  />
                  <span>Available for bookings (show in directory)</span>
                </label>

                <Button type="submit" disabled={saving} className="w-full">
                  {saving ? "Saving..." : "Save Guide Profile"}
                </Button>
              </form>
            )}
          </Card>

          {/* Incoming Booking Requests */}
          <Card className="lg:col-span-3">
            <h2 className="text-xl font-bold text-slate-900">
              {isAdmin ? "All Guide Booking Requests" : "Incoming Booking Requests"}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Confirm or decline requests submitted by travelers.
            </p>

            {loading ? (
              <p className="py-8 text-center text-sm text-slate-500">
                Loading booking requests...
              </p>
            ) : bookings.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">
                No booking requests yet.
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                {bookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <Avatar
                          user={{
                            name: booking.traveler_name || "Traveler",
                            avatar_path: booking.traveler_avatar,
                          }}
                          size="sm"
                        />
                        <div>
                          <p className="font-bold text-slate-900">
                            {booking.traveler_name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {booking.traveler_email}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide ${
                          statusStyles[booking.status] || statusStyles.pending
                        }`}
                      >
                        {booking.status}
                      </span>
                    </div>

                    <div className="mt-3 grid gap-2 text-xs text-slate-700 sm:grid-cols-3">
                      <div>
                        <span className="text-slate-500">Guide: </span>
                        <strong>{booking.guide_name}</strong>
                      </div>
                      <div>
                        <span className="text-slate-500">Start: </span>
                        <strong>{formatDate(booking.start_date)}</strong>
                      </div>
                      <div>
                        <span className="text-slate-500">Duration: </span>
                        <strong>
                          {booking.days} day{booking.days === 1 ? "" : "s"} ($
                          {booking.total_cost})
                        </strong>
                      </div>
                    </div>

                    {booking.notes && (
                      <p className="mt-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
                        “{booking.notes}”
                      </p>
                    )}

                    {booking.status === "pending" && (
                      <div className="mt-3 flex flex-wrap justify-end gap-2">
                        <button
                          type="button"
                          disabled={updatingId === booking.id}
                          onClick={() => handleStatus(booking.id, "declined")}
                          className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          Decline
                        </button>
                        <button
                          type="button"
                          disabled={updatingId === booking.id}
                          onClick={() => handleStatus(booking.id, "confirmed")}
                          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                          Confirm Booking
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </Container>
    </section>
  );
}
