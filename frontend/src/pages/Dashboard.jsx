import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";

function formatCreatedAt(value) {
  if (!value) return "Unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "full",
    timeStyle: "medium",
  }).format(date);
}

const roleStyles = {
  admin: "bg-purple-100 text-purple-800 border-purple-200",
  guide: "bg-amber-100 text-amber-800 border-amber-200",
  traveler: "bg-emerald-100 text-emerald-800 border-emerald-200",
};

export default function Dashboard({
  user,
  authLoading,
  onUserLoaded,
  onLogout,
}) {
  const [itineraries, setItineraries] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const userId = user?.id;

  useEffect(() => {
    if (authLoading || !userId) return;
    let cancelled = false;

    async function fetchDashboardData() {
      try {
        const [meRes, itinRes] = await Promise.all([
          fetch("/api/auth/me", { credentials: "include" }),
          fetch("/api/itineraries", { credentials: "include" }),
        ]);

        if (meRes.ok) {
          const meData = await meRes.json();
          if (!cancelled && meData?.user && onUserLoaded) {
            onUserLoaded(meData.user);
          }
        }

        if (itinRes.ok) {
          const itinData = await itinRes.json();
          if (!cancelled && Array.isArray(itinData?.itineraries)) {
            setItineraries(itinData.itineraries);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Failed to load dashboard data");
        }
      } finally {
        if (!cancelled) setLoadingData(false);
      }
    }

    fetchDashboardData();
    return () => {
      cancelled = true;
    };
  }, [authLoading, userId, onUserLoaded]);

  async function handleDeleteItinerary(id) {
    setError("");
    setStatusMessage("");
    try {
      const res = await fetch(`/api/itineraries/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Unable to delete itinerary");
      setItineraries((prev) => prev.filter((item) => item.id !== id));
      setStatusMessage("Saved itinerary removed.");
    } catch (err) {
      setError(err.message || "Unable to delete itinerary");
    }
  }

  if (authLoading) {
    return (
      <Container className="py-16 text-center">
        <p className="text-base font-medium text-slate-600">
          Loading your dashboard...
        </p>
      </Container>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ message: "Please log in to view your dashboard." }}
      />
    );
  }

  const activeUser = user;
  const roleKey = (activeUser.role || "traveler").toLowerCase();

  return (
    <section className="min-h-[calc(100vh-8rem)] bg-slate-50 py-10 sm:py-14">
      <Container className="space-y-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-brand-600">
              Traveler Dashboard
            </p>
            <h1 className="mt-1 text-3xl font-extrabold text-slate-900 sm:text-4xl">
              Namaste, {activeUser.name}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Manage your Visit Nepal — Bagmati Pradesh profile and saved trip
              itineraries.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button as={Link} to="/#itinerary" variant="outline">
              Build Itinerary
            </Button>
            <Button onClick={onLogout}>Log out</Button>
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
              Role: {activeUser.role || "traveler"}
            </span>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                User Name
              </p>
              <p className="mt-1.5 text-lg font-bold text-slate-900">
                {activeUser.name}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                User Role
              </p>
              <p className="mt-1.5 text-lg font-bold capitalize text-brand-700">
                {activeUser.role || "traveler"}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Email Address
              </p>
              <p className="mt-1.5 break-all text-base font-semibold text-slate-900">
                {activeUser.email}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Account Created (Date &amp; Time)
              </p>
              <p className="mt-1.5 text-sm font-bold text-slate-900">
                {formatCreatedAt(activeUser.created_at)}
              </p>
            </div>
          </div>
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

                    <div className="mt-4 flex justify-end border-t border-slate-200 pt-3">
                      <button
                        type="button"
                        onClick={() => handleDeleteItinerary(itin.id)}
                        className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        Delete Plan
                      </button>
                    </div>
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
