import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import Input from "../components/ui/Input";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { useDebounce } from "../hooks/useDebounce";
import { CATEGORIES, DISTRICTS } from "../data/bagmatiData";
import { validateDestinationForm } from "../utils/validators";
import {
  fetchDestinations,
  createDestinationApi,
  updateDestinationApi,
  deleteDestinationApi,
} from "../api/destinations";

const EMPTY_FORM = {
  name: "",
  district: "kathmandu",
  category: "heritage",
  rating: "4.8",
  duration: "Half Day",
  bestTime: "October to March",
  entryFee: "Free",
  location: "",
  shortDesc: "",
  fullDesc: "",
  image: "",
  highlights: "",
};

const districtOptions = DISTRICTS.filter((d) => d.id !== "all");
const categoryOptions = CATEGORIES.filter((c) => c.id !== "all");

export default function ManageDestinations() {
  const { user, isAdmin } = useAuth();
  const toast = useToast();

  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 250);
  const [districtFilter, setDistrictFilter] = useState("all");

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchDestinations({
      district: districtFilter,
      search: debouncedSearch,
    })
      .then((data) => {
        if (!cancelled && Array.isArray(data?.destinations)) {
          setDestinations(data.destinations);
        }
      })
      .catch((err) => {
        if (!cancelled) setServerError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [districtFilter, debouncedSearch]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setServerError("");
  }

  function startEdit(dest) {
    setEditingId(dest.id);
    setForm({
      name: dest.name || "",
      district: dest.district || "kathmandu",
      category: dest.category || "heritage",
      rating: String(dest.rating ?? 4.8),
      duration: dest.duration || "Half Day",
      bestTime: dest.bestTime || "Year-round",
      entryFee: dest.entryFee || "Free",
      location: dest.location || "",
      shortDesc: dest.shortDesc || "",
      fullDesc: dest.fullDesc || "",
      image: dest.image || "",
      highlights: Array.isArray(dest.highlights) ? dest.highlights.join(", ") : "",
    });
    setErrors({});
    setServerError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setImageFile(null);
    setErrors({});
    setServerError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = validateDestinationForm(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    setServerError("");
    try {
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("district", form.district);
      formData.append("category", form.category);
      formData.append("rating", String(Number(form.rating) || 4.8));
      formData.append("duration", form.duration);
      formData.append("bestTime", form.bestTime);
      formData.append("entryFee", form.entryFee);
      formData.append("location", form.location);
      formData.append("shortDesc", form.shortDesc);
      formData.append("fullDesc", form.fullDesc);
      formData.append("highlights", form.highlights);
      formData.append("image", form.image);
      if (imageFile) {
        formData.append("imageFile", imageFile);
      }

      if (editingId) {
        const res = await updateDestinationApi(editingId, formData);
        setDestinations((prev) =>
          prev.map((d) => (d.id === editingId ? res.destination : d))
        );
        toast(`Updated "${res.destination.name}"`);
        cancelEdit();
      } else {
        const res = await createDestinationApi(formData);
        setDestinations((prev) => [res.destination, ...prev]);
        toast(`Added "${res.destination.name}" to Bagmati Pradesh catalog`);
        setForm(EMPTY_FORM);
        setImageFile(null);
      }
    } catch (err) {
      setServerError(err.message || "Unable to save destination");
      toast(err.message || "Unable to save destination", "error");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(dest) {
    if (!isAdmin) return;
    setServerError("");
    setDeletingId(dest.id);
    try {
      await deleteDestinationApi(dest.id);
      setDestinations((prev) => prev.filter((d) => d.id !== dest.id));
      if (editingId === dest.id) cancelEdit();
      toast(`Deleted "${dest.name}"`, "info");
    } catch (err) {
      setServerError(err.message || "Unable to delete destination");
      toast(err.message || "Unable to delete destination", "error");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="min-h-[calc(100vh-8rem)] bg-slate-50 py-10 sm:py-14">
      <Container className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-brand-600">
              RBAC Destination Manager
            </p>
            <h1 className="mt-1 text-3xl font-extrabold text-slate-900 sm:text-4xl">
              Manage Bagmati Destinations
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Signed in as <strong>{user.name}</strong> (
              <span className="capitalize font-semibold text-brand-700">
                {user.role}
              </span>
              ).{" "}
              {isAdmin
                ? "Admins have full Create, Read, Update, and Delete permissions."
                : "Guides can Create, Read, and Update destinations. Only Admins can Delete."}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button as={Link} to="/dashboard" variant="outline">
              Dashboard
            </Button>
            <Button as={Link} to="/#destinations" variant="outline">
              Public Explorer
            </Button>
          </div>
        </div>

        <Alert>{serverError}</Alert>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Create / Update Form */}
          <Card className="lg:col-span-5">
            <h2 className="text-xl font-bold text-slate-900">
              {editingId ? "Edit Destination" : "Add New Destination"}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {editingId
                ? "Update destination details in PostgreSQL."
                : "Publish a verified destination to the Bagmati Pradesh catalog."}
            </p>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="mt-5 flex flex-col gap-3.5"
            >
              <Input
                id="dest-name"
                name="name"
                label="Destination Name"
                placeholder="e.g. Changu Narayan Temple"
                value={form.name}
                onChange={handleChange}
                error={errors.name}
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="dest-district"
                    className="text-sm font-medium text-slate-700"
                  >
                    Bagmati District
                  </label>
                  <select
                    id="dest-district"
                    name="district"
                    value={form.district}
                    onChange={handleChange}
                    className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900"
                  >
                    {districtOptions.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                  {errors.district && (
                    <p className="text-sm text-red-600">{errors.district}</p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="dest-category"
                    className="text-sm font-medium text-slate-700"
                  >
                    Category
                  </label>
                  <select
                    id="dest-category"
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900"
                  >
                    {categoryOptions.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  {errors.category && (
                    <p className="text-sm text-red-600">{errors.category}</p>
                  )}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  id="dest-duration"
                  name="duration"
                  label="Duration"
                  placeholder="e.g. 2-3 Hours"
                  value={form.duration}
                  onChange={handleChange}
                />
                <Input
                  id="dest-rating"
                  name="rating"
                  type="number"
                  step="0.1"
                  min="1"
                  max="5"
                  label="Rating (1.0–5.0)"
                  value={form.rating}
                  onChange={handleChange}
                  error={errors.rating}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  id="dest-bestTime"
                  name="bestTime"
                  label="Best Season"
                  placeholder="October to March"
                  value={form.bestTime}
                  onChange={handleChange}
                />
                <Input
                  id="dest-entryFee"
                  name="entryFee"
                  label="Entry Fee"
                  placeholder="NPR 400 (Foreigners)"
                  value={form.entryFee}
                  onChange={handleChange}
                />
              </div>

              <Input
                id="dest-location"
                name="location"
                label="Specific Location"
                placeholder="e.g. Changunarayan Municipality"
                value={form.location}
                onChange={handleChange}
              />

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="dest-shortDesc"
                  className="text-sm font-medium text-slate-700"
                >
                  Short Description
                </label>
                <textarea
                  id="dest-shortDesc"
                  name="shortDesc"
                  rows={2}
                  value={form.shortDesc}
                  onChange={handleChange}
                  placeholder="Brief 1-sentence summary shown on destination cards..."
                  className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-600 ${
                    errors.shortDesc ? "border-red-500" : "border-slate-300"
                  }`}
                />
                {errors.shortDesc && (
                  <p className="text-sm text-red-600">{errors.shortDesc}</p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="dest-fullDesc"
                  className="text-sm font-medium text-slate-700"
                >
                  Full Description (optional)
                </label>
                <textarea
                  id="dest-fullDesc"
                  name="fullDesc"
                  rows={3}
                  value={form.fullDesc}
                  onChange={handleChange}
                  placeholder="Detailed history, route tips, and highlights..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-600"
                />
              </div>

              <Input
                id="dest-highlights"
                name="highlights"
                label="Highlights (comma-separated)"
                placeholder="UNESCO Site, Stone Carvings, Sunset View"
                value={form.highlights}
                onChange={handleChange}
              />

              <Input
                id="dest-image"
                name="image"
                type="url"
                label="Image URL (or upload file below)"
                placeholder="https://images.unsplash.com/..."
                value={form.image}
                onChange={handleChange}
              />

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="dest-imageFile"
                  className="text-sm font-medium text-slate-700"
                >
                  Upload Destination Photo (Admin / Guide)
                </label>
                <input
                  id="dest-imageFile"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  className="w-full text-xs text-stone-600 file:mr-2 file:rounded-md file:border-0 file:bg-stone-900 file:px-3 file:py-2 file:font-semibold file:text-white"
                />
                {imageFile && (
                  <p className="text-xs text-emerald-700">
                    Selected file: {imageFile.name}
                  </p>
                )}
              </div>

              <div className="mt-2 flex gap-2">
                <Button type="submit" disabled={submitting} className="flex-1">
                  {submitting
                    ? "Saving..."
                    : editingId
                      ? "Update Destination"
                      : "Create Destination"}
                </Button>
                {editingId && (
                  <Button type="button" variant="outline" onClick={cancelEdit}>
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          </Card>

          {/* Retrieve & Manage Table */}
          <Card className="lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Catalog ({destinations.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Stored in PostgreSQL `destinations` table.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <input
                  type="search"
                  value={search}
                  onChange={(e) => {
                    setLoading(true);
                    setSearch(e.target.value);
                  }}
                  placeholder="Search destinations..."
                  className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
                />
                <select
                  value={districtFilter}
                  onChange={(e) => {
                    setLoading(true);
                    setDistrictFilter(e.target.value);
                  }}
                  className="min-h-10 rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
                >
                  {DISTRICTS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {loading ? (
              <p className="py-10 text-center text-sm text-slate-500">
                Loading destinations...
              </p>
            ) : destinations.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">
                No destinations match the current filter.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {destinations.map((dest) => (
                  <div
                    key={dest.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-slate-900">
                          {dest.name}
                        </h3>
                        <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                          {dest.districtName}
                        </span>
                        <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-medium capitalize text-slate-700">
                          {dest.category}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                        {dest.shortDesc}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(dest)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        Edit
                      </button>
                      {isAdmin ? (
                        <button
                          type="button"
                          disabled={deletingId === dest.id}
                          onClick={() => handleDelete(dest)}
                          className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          {deletingId === dest.id ? "Deleting..." : "Delete"}
                        </button>
                      ) : (
                        <span
                          title="Admin role required to delete"
                          className="rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1.5 text-[11px] font-medium text-slate-400"
                        >
                          Admin only
                        </span>
                      )}
                    </div>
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
