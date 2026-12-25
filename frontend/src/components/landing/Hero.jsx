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
      className="border-b border-stone-200 bg-[#faf7f2] py-10 sm:py-14 lg:py-16"
    >
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Left Column */}
          <div className="lg:col-span-6">
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-widest text-stone-600">
              <span className="border-l-2 border-brand-600 pl-2.5 font-semibold text-brand-700">
                Bagmati Province · Nepal
              </span>
              <span>27.7172° N, 85.3240° E</span>
            </div>

            <h1 className="font-display mt-4 text-4xl font-bold leading-[1.08] tracking-tight text-stone-900 sm:text-5xl xl:text-6xl">
              From Kathmandu courtyards to the Langtang ridgeline.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg">
              Plan travel across all 13 districts of Bagmati Pradesh — verified
              heritage entries, local mountain stays, regional Newari &amp;
              Tamang cuisine, trekking permits, and licensed guides in one
              dispatch portal.
            </p>

            {/* District Search & Filter Bar */}
            <div className="mt-7 flex flex-col gap-2.5 rounded-xl border border-stone-300 bg-white p-2.5 sm:flex-row">
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search stupas, treks, lodges, dishes..."
                aria-label="Search destinations"
                className="min-h-11 flex-1 rounded-lg border border-stone-200 bg-stone-50 px-3 text-sm text-stone-900 outline-none focus:border-brand-600 focus:bg-white"
              />
              <select
                value={activeDistrict}
                onChange={(e) => onDistrictChange(e.target.value)}
                aria-label="Filter by district"
                className="min-h-11 rounded-lg border border-stone-200 bg-stone-50 px-3 text-sm text-stone-900 outline-none focus:border-brand-600 sm:w-52"
              >
                {districts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              <Button as="a" href="#destinations" className="sm:min-w-32">
                Find Places
              </Button>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button as={Link} to="/destinations" variant="outline">
                Browse Destinations &amp; Reviews
              </Button>
              <Button as={Link} to="/guides" variant="ghost">
                Licensed Guides
              </Button>
              <Button as={Link} to="/documents" variant="ghost">
                Permit Vault
              </Button>
            </div>

            {/* Horizontal Ledger Bar (non-card metrics) */}
            <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-stone-200 pt-6 sm:grid-cols-4">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-stone-500">
                  Districts
                </dt>
                <dd className="font-display mt-1 text-2xl font-bold text-stone-900">
                  13 Regions
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-stone-500">
                  Valley Heritage
                </dt>
                <dd className="font-display mt-1 text-2xl font-bold text-stone-900">
                  7 UNESCO Sites
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-stone-500">
                  Gosaikunda Pass
                </dt>
                <dd className="font-display mt-1 text-2xl font-bold text-stone-900">
                  4,380 m
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-stone-500">
                  Chitwan Park
                </dt>
                <dd className="font-display mt-1 text-2xl font-bold text-stone-900">
                  952 km²
                </dd>
              </div>
            </dl>
          </div>

          {/* Photographic Right Collage */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-12 gap-3 sm:gap-4">
              <div className="col-span-12 overflow-hidden rounded-xl border border-stone-200 bg-white p-2">
                <div className="relative aspect-[16/10] overflow-hidden rounded-lg">
                  <img
                    src="/images/bagmati-hero.jpg"
                    alt="Patan Durbar Square brick temples with the Langtang Himalayas at sunrise"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-stone-950/75 via-stone-950/25 to-transparent p-4 text-white">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-amber-200">
                      Kathmandu Valley · Elevation 1,350 m
                    </p>
                    <p className="text-sm font-semibold sm:text-base">
                      Patan Durbar Courtyard &amp; Himalayan Horizon
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-span-6 overflow-hidden rounded-xl border border-stone-200 bg-white p-2">
                <div className="relative aspect-[4/3] overflow-hidden rounded-lg">
                  <img
                    src="/images/langtang-trek.jpg"
                    alt="Langtang alpine trail beside turquoise glacial water and mani stone wall"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-stone-950/70 px-3 py-2 text-xs font-medium text-white">
                    Rasuwa · Langtang &amp; Gosaikunda
                  </div>
                </div>
              </div>

              <div className="col-span-6 overflow-hidden rounded-xl border border-stone-200 bg-white p-2">
                <div className="relative aspect-[4/3] overflow-hidden rounded-lg">
                  <img
                    src="/images/chitwan-safari.jpg"
                    alt="One-horned rhinoceros in morning mist at Chitwan National Park"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-stone-950/70 px-3 py-2 text-xs font-medium text-white">
                    Chitwan · Rapti Wildlife Reserve
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
