import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import Avatar from "../components/ui/Avatar";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { fetchDestinations } from "../api/destinations";
import {
  listReviews,
  listAdminReviews,
  createReviewApi,
  updateReviewApi,
  deleteReviewApi,
} from "../api/reviews";
import { CATEGORIES, DISTRICTS, DESTINATIONS } from "../data/bagmatiData";
import { uploadUrl } from "../utils/urls";

const REVIEW_INITIAL = {
  destinationSlug: DESTINATIONS[0]?.id || "pashupatinath",
  rating: 5,
  title: "",
  comment: "",
};

export default function Destinations() {
  const { user, isAdmin } = useAuth();
  const toast = useToast();

  const [destinations, setDestinations] = useState(DESTINATIONS);
  const [district, setDistrict] = useState("all");
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");

  const [reviews, setReviews] = useState([]);
  const [selectedSlug, setSelectedSlug] = useState("");
  const [reviewForm, setReviewForm] = useState(REVIEW_INITIAL);
  const [photoFile, setPhotoFile] = useState(null);
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [savingReview, setSavingReview] = useState(false);
  const [reviewError, setReviewError] = useState("");

  useEffect(() => {
    fetchDestinations()
      .then((data) => {
        if (Array.isArray(data?.destinations) && data.destinations.length > 0) {
          setDestinations(data.destinations);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const loader = isAdmin
      ? listAdminReviews()
      : listReviews({ destinationSlug: selectedSlug });

    loader
      .then((data) => {
        if (Array.isArray(data?.reviews)) {
          setReviews(
            isAdmin && selectedSlug
              ? data.reviews.filter((r) => r.destination_slug === selectedSlug)
              : data.reviews
          );
        }
      })
      .catch(() => {});
  }, [selectedSlug, isAdmin]);

  const filteredDestinations = destinations.filter((item) => {
    const okDistrict = district === "all" || item.district === district;
    const okCat = category === "all" || item.category === category;
    const q = search.trim().toLowerCase();
    const okSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.districtName.toLowerCase().includes(q) ||
      item.shortDesc.toLowerCase().includes(q);
    return okDistrict && okCat && okSearch;
  });

  function startEditReview(rev) {
    setEditingReviewId(rev.id);
    setReviewForm({
      destinationSlug: rev.destination_slug,
      rating: rev.rating,
      title: rev.title,
      comment: rev.comment,
    });
    setPhotoFile(null);
    setReviewError("");
  }

  async function handleReviewSubmit(e) {
    e.preventDefault();
    setReviewError("");
    const destObj = destinations.find(
      (d) => (d.slug || d.id) === reviewForm.destinationSlug
    ) ||
      destinations[0] || {
        id: reviewForm.destinationSlug,
        name: reviewForm.destinationSlug,
        district: "kathmandu",
      };

    if (reviewForm.title.trim().length < 3) {
      setReviewError("Headline must be at least 3 characters.");
      return;
    }
    if (reviewForm.comment.trim().length < 10) {
      setReviewError("Review story must be at least 10 characters.");
      return;
    }

    setSavingReview(true);
    try {
      const fd = new FormData();
      fd.append("destinationSlug", destObj.slug || String(destObj.id));
      fd.append("destinationName", destObj.name);
      fd.append("district", destObj.district || "kathmandu");
      fd.append("rating", String(reviewForm.rating));
      fd.append("title", reviewForm.title.trim());
      fd.append("comment", reviewForm.comment.trim());
      if (photoFile) {
        fd.append("photo", photoFile);
      }

      if (editingReviewId) {
        const res = await updateReviewApi(editingReviewId, fd);
        setReviews((prev) =>
          prev.map((r) => (r.id === editingReviewId ? res.review : r))
        );
        setEditingReviewId(null);
        toast("Review updated");
      } else {
        const res = await createReviewApi(fd);
        setReviews((prev) => [res.review, ...prev]);
        toast("Field review published");
      }

      setReviewForm(REVIEW_INITIAL);
      setPhotoFile(null);
    } catch (err) {
      setReviewError(err.message || "Unable to save review");
      toast(err.message || "Unable to save review", "error");
    } finally {
      setSavingReview(false);
    }
  }

  async function handleAdminStatus(rev, status) {
    try {
      const res = await updateReviewApi(rev.id, { status });
      setReviews((prev) => prev.map((r) => (r.id === rev.id ? res.review : r)));
      toast(`Review marked ${status}`);
    } catch (err) {
      toast(err.message || "Update failed", "error");
    }
  }

  async function handleDeleteReview(id) {
    try {
      await deleteReviewApi(id);
      setReviews((prev) => prev.filter((r) => r.id !== id));
      toast("Review deleted", "info");
    } catch (err) {
      toast(err.message || "Delete failed", "error");
    }
  }

  return (
    <section className="min-h-[calc(100vh-8rem)] bg-[#faf7f2] py-10 sm:py-14">
      <Container className="space-y-12">
        {/* Page Header with Photo Banner */}
        <div className="grid items-center gap-8 overflow-hidden rounded-2xl border border-stone-200 bg-white lg:grid-cols-12">
          <div className="p-6 sm:p-10 lg:col-span-7">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-brand-700">
              Bagmati Pradesh Atlas
            </p>
            <h1 className="font-display mt-2 text-3xl font-bold text-stone-900 sm:text-5xl">
              Destinations &amp; Field Reports
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone-600 sm:text-base">
              Browse destinations stored in PostgreSQL across all 13 districts,
              filter by experience, and share firsthand trail reports with photos.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button as={Link} to="/documents" variant="outline">
                Open Permit Vault
              </Button>
              {(user?.role === "guide" || isAdmin) && (
                <Button as={Link} to="/manage/destinations">
                  Manage Catalog (RBAC)
                </Button>
              )}
            </div>
          </div>
          <div className="h-56 lg:col-span-5 lg:h-full">
            <img
              src="/images/bagmati-hero.jpg"
              alt="Bagmati valley temples and snowy ridges"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-stone-200 bg-white p-4">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search destination name or keyword..."
            className="min-h-11 flex-1 rounded-lg border border-stone-300 px-3 text-sm"
          />
          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="min-h-11 rounded-lg border border-stone-300 bg-white px-3 text-sm"
          >
            {DISTRICTS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="min-h-11 rounded-lg border border-stone-300 bg-white px-3 text-sm"
          >
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        {/* Destinations Responsive Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredDestinations.map((dest) => {
            const slug = dest.slug || dest.id;
            return (
              <Card key={dest.id} className="flex flex-col overflow-hidden p-0">
                <div className="relative h-48 w-full overflow-hidden bg-stone-100">
                  <img
                    src={dest.image}
                    alt={dest.name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded-md bg-stone-950/80 px-2.5 py-1 font-mono text-[11px] font-semibold uppercase text-white">
                    {dest.districtName}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-display text-lg font-bold text-stone-900">
                      {dest.name}
                    </h2>
                    <span className="font-mono text-xs font-bold text-amber-700">
                      {dest.rating}★
                    </span>
                  </div>
                  <p className="mt-2 flex-1 text-sm text-stone-600">
                    {dest.shortDesc}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-stone-100 pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSlug(slug);
                        setReviewForm((p) => ({ ...p, destinationSlug: slug }));
                      }}
                      className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-100"
                    >
                      View &amp; Review Spot
                    </button>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(dest.googleMapQuery || dest.name)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-stone-800"
                    >
                      Maps
                    </a>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* User + Admin Field Reviews CRUD Section */}
        <div className="grid gap-8 border-t border-stone-200 pt-10 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-brand-700">
              Traveler Field Notes (CRUD)
            </p>
            <h2 className="font-display mt-1 text-2xl font-bold text-stone-900">
              {editingReviewId ? "Edit Your Field Review" : "Write a Destination Review"}
            </h2>
            {!user ? (
              <p className="mt-3 text-sm text-stone-600">
                <Link to="/login" className="font-semibold text-brand-700 underline">
                  Log in
                </Link>{" "}
                or{" "}
                <Link to="/register" className="font-semibold text-brand-700 underline">
                  register
                </Link>{" "}
                to publish reviews and upload field photos.
              </p>
            ) : (
              <form onSubmit={handleReviewSubmit} className="mt-4 space-y-3.5">
                {reviewError && <Alert>{reviewError}</Alert>}

                <div>
                  <label className="text-xs font-semibold text-stone-700">
                    Destination
                  </label>
                  <select
                    value={reviewForm.destinationSlug}
                    onChange={(e) =>
                      setReviewForm((p) => ({
                        ...p,
                        destinationSlug: e.target.value,
                      }))
                    }
                    className="mt-1 min-h-10 w-full rounded-lg border border-stone-300 bg-white px-3 text-sm"
                  >
                    {destinations.map((d) => {
                      const slug = d.slug || String(d.id);
                      return (
                        <option key={slug} value={slug}>
                          {d.name} ({d.districtName})
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-stone-700">
                    Rating (1–5)
                  </label>
                  <select
                    value={reviewForm.rating}
                    onChange={(e) =>
                      setReviewForm((p) => ({ ...p, rating: Number(e.target.value) }))
                    }
                    className="mt-1 min-h-10 w-full rounded-lg border border-stone-300 bg-white px-3 text-sm"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Star{n > 1 ? "s" : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-stone-700">
                    Headline
                  </label>
                  <input
                    type="text"
                    value={reviewForm.title}
                    onChange={(e) =>
                      setReviewForm((p) => ({ ...p, title: e.target.value }))
                    }
                    placeholder="e.g. Clear Langtang pass at dawn"
                    className="mt-1 min-h-10 w-full rounded-lg border border-stone-300 px-3 text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-stone-700">
                    Trail / Visit Notes
                  </label>
                  <textarea
                    rows={3}
                    value={reviewForm.comment}
                    onChange={(e) =>
                      setReviewForm((p) => ({ ...p, comment: e.target.value }))
                    }
                    placeholder="Share timing, transport cost, or heritage tips..."
                    className="mt-1 w-full rounded-lg border border-stone-300 p-3 text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-stone-700">
                    Field Photo (optional, JPG/PNG/WebP)
                  </label>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                    className="mt-1 w-full text-xs text-stone-600 file:mr-2 file:rounded-md file:border-0 file:bg-stone-900 file:px-3 file:py-2 file:font-semibold file:text-white"
                  />
                </div>

                <div className="flex gap-2">
                  <Button type="submit" disabled={savingReview} className="flex-1">
                    {savingReview
                      ? "Saving..."
                      : editingReviewId
                        ? "Update Review"
                        : "Publish Review"}
                  </Button>
                  {editingReviewId && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setEditingReviewId(null);
                        setReviewForm(REVIEW_INITIAL);
                      }}
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </form>
            )}
          </Card>

          <Card className="lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-stone-900">
                  Community Field Reviews ({reviews.length})
                </h2>
                <p className="text-xs text-stone-500">
                  Authors can edit/delete their own notes; Admins can feature,
                  hide, or remove reviews.
                </p>
              </div>
              {selectedSlug && (
                <button
                  type="button"
                  onClick={() => setSelectedSlug("")}
                  className="rounded-lg border border-stone-300 px-3 py-1 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                >
                  Show All Spots
                </button>
              )}
            </div>

            {reviews.length === 0 ? (
              <p className="py-10 text-center text-sm text-stone-500">
                No reviews published yet for this filter.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {reviews.map((rev) => {
                  const canModify = user && (rev.user_id === user.id || isAdmin);
                  return (
                    <div
                      key={rev.id}
                      className="rounded-xl border border-stone-200 bg-[#faf7f2] p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <Avatar
                            user={{
                              name: rev.author_name,
                              avatar_path: rev.author_avatar,
                            }}
                            size="sm"
                          />
                          <div>
                            <p className="text-sm font-bold text-stone-900">
                              {rev.title}
                            </p>
                            <p className="text-xs text-stone-500">
                              {rev.author_name} • {rev.destination_name} •{" "}
                              <span className="font-semibold text-amber-700">
                                {rev.rating}/5★
                              </span>
                            </p>
                          </div>
                        </div>

                        {rev.status !== "published" && (
                          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-amber-800">
                            {rev.status}
                          </span>
                        )}
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-stone-700">
                        {rev.comment}
                      </p>

                      {rev.photo_path && (
                        <img
                          src={uploadUrl(rev.photo_path)}
                          alt={rev.title}
                          className="mt-3 max-h-56 rounded-lg border border-stone-200 object-cover"
                        />
                      )}

                      {canModify && (
                        <div className="mt-3 flex flex-wrap justify-end gap-2 border-t border-stone-200 pt-3">
                          <button
                            type="button"
                            onClick={() => startEditReview(rev)}
                            className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                          >
                            Edit
                          </button>
                          {isAdmin && (
                            <select
                              value={rev.status}
                              onChange={(e) => handleAdminStatus(rev, e.target.value)}
                              className="rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs font-semibold"
                            >
                              <option value="published">Published</option>
                              <option value="featured">Featured</option>
                              <option value="hidden">Hidden</option>
                            </select>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteReview(rev.id)}
                            className="rounded-lg border border-red-200 bg-white px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </Container>
    </section>
  );
}
