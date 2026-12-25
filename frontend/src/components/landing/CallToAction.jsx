import Container from "../layout/Container";
import Button from "../ui/Button";
import { Link } from "react-router-dom";

export default function CallToAction({ user }) {
  return (
    <section className="bg-[#faf7f2] py-12 sm:py-16">
      <Container>
        <div className="grid items-center overflow-hidden rounded-2xl border border-stone-300 bg-stone-900 text-white lg:grid-cols-12">
          <div className="p-8 sm:p-10 lg:col-span-7 lg:p-12">
            <p className="font-mono text-xs uppercase tracking-widest text-amber-300">
              Traveler Workspace
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold sm:text-4xl">
              {user
                ? "Manage itineraries, permits, and reviews from your workspace."
                : "Register with your traveler photo and plan your Bagmati trip."}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone-300 sm:text-base">
              Keep your saved schedules, uploaded trekking permits, guide
              bookings, and destination field reviews synced with PostgreSQL.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              {user ? (
                <>
                  <Button as={Link} to="/dashboard" variant="light">
                    Open Dashboard
                  </Button>
                  <Button
                    as={Link}
                    to="/documents"
                    variant="outline"
                    className="border-stone-400 text-white hover:bg-stone-800"
                  >
                    Upload Permits
                  </Button>
                </>
              ) : (
                <>
                  <Button as={Link} to="/register" variant="light">
                    Create Traveler Account
                  </Button>
                  <Button
                    as={Link}
                    to="/destinations"
                    variant="outline"
                    className="border-stone-400 text-white hover:bg-stone-800"
                  >
                    Explore Spots
                  </Button>
                </>
              )}
            </div>
          </div>

          <div className="h-64 lg:col-span-5 lg:h-full">
            <img
              src="/images/langtang-trek.jpg"
              alt="Alpine pass and glacial waters along Langtang route"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
