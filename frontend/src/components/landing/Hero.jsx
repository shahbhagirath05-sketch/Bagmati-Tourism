import Container from "../layout/Container";
import Button from "../ui/Button";
import { Link } from "react-router-dom";

export default function Hero({
  searchKeyword,
  onSearchChange,
  activeDistrict,
  onDistrictChange,
  districts,
}) {
  return (
    <section
      id="top"
      className="bg-linear-to-b from-brand-50 via-white to-slate-50"
    >
      <Container className="py-14 text-center sm:py-20">
        <p className="inline-block rounded-full bg-brand-100 px-4 py-1 text-sm font-semibold text-brand-700">
          Province No. 3 — Official Tourism &amp; Guide Portal
        </p>

        <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
          Experience the Himalayan Heart of{" "}
          <span className="text-brand-600">Nepal &amp; Bagmati Pradesh</span>
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
          Explore 13 Bagmati districts, UNESCO Durbar Squares, Langtang &amp;
          Gosaikunda treks, Chitwan jungle safaris, local stays, food by
          location, and day-by-day trip planning.
        </p>

        {/* Quick Search & District Filter Bar */}
        <div className="mx-auto mt-8 flex max-w-3xl flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:flex-row">
          <input
            type="text"
            value={searchKeyword}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search temples, hotels, food, treks..."
            className="min-h-11 flex-1 rounded-lg border border-slate-300 px-3 text-slate-900 outline-none focus:border-brand-600"
          />
          <select
            value={activeDistrict}
            onChange={(e) => onDistrictChange(e.target.value)}
            className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-slate-900 outline-none focus:border-brand-600 sm:w-56"
          >
            {districts.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <Button as="a" href="#destinations" className="sm:min-w-36">
            Explore
          </Button>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button as="a" href="#itinerary" variant="outline">
            Open Itinerary Builder
          </Button>
          <Button as={Link} to="/register" variant="ghost">
            Save Trips (Create Account)
          </Button>
        </div>

        {/* Quick Stats */}
        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-2xl font-extrabold text-brand-600">13</p>
            <p className="text-xs font-medium text-slate-600">
              Bagmati Districts
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-2xl font-extrabold text-brand-600">7</p>
            <p className="text-xs font-medium text-slate-600">
              UNESCO Heritage Sites
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-2xl font-extrabold text-brand-600">4,380m</p>
            <p className="text-xs font-medium text-slate-600">
              Gosaikunda Holy Lake
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-2xl font-extrabold text-brand-600">500+</p>
            <p className="text-xs font-medium text-slate-600">
              Wildlife Species in Chitwan
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
