import Container from "../layout/Container";
import Button from "../ui/Button";
import { Link } from "react-router-dom";

export default function CallToAction({ user }) {
  return (
    <section className="py-14 sm:py-16">
      <Container>
        <div className="rounded-3xl bg-brand-600 px-6 py-12 text-center sm:px-12">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            {user ? "Ready to save your next Nepal itinerary?" : "Ready to plan your Nepal adventure?"}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-brand-100">
            Create your free traveler account to save Bagmati Pradesh trip plans
            and access your itinerary from any device.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {user ? (
              <>
                <Button as={Link} to="/dashboard" variant="light">
                  Go to Dashboard
                </Button>
                <Button
                  as="a"
                  href="#itinerary"
                  variant="outline"
                  className="border-white text-white hover:bg-brand-700"
                >
                  Itinerary Builder
                </Button>
              </>
            ) : (
              <Button as={Link} to="/register" variant="light">
                Create an account
              </Button>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
