import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import GuideDirectory from "../components/tourism/GuideDirectory";
import Button from "../components/ui/Button";
import { GUIDES } from "../data/bagmatiData";

export default function Guides() {
  const [guides, setGuides] = useState(GUIDES);

  useEffect(() => {
    fetch("/api/tourism/guides")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setGuides(data);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="bg-[#faf7f2] py-10 sm:py-14">
      <Container className="mb-8">
        <div className="grid items-center gap-8 overflow-hidden rounded-2xl border border-stone-200 bg-white lg:grid-cols-12">
          <div className="p-6 sm:p-10 lg:col-span-7">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-brand-700">
              Licensed Himalayan &amp; Heritage Specialists
            </p>
            <h1 className="font-display mt-2 text-3xl font-bold text-stone-900 sm:text-5xl">
              Certified Bagmati Guides
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone-600 sm:text-base">
              Book regional guides registered on Bagmati-Tourism for Langtang
              treks, Kathmandu Durbar heritage walks, and Chitwan buffer-zone
              safaris.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button as={Link} to="/destinations" variant="outline">
                Explore Destinations
              </Button>
              <Button as={Link} to="/documents" variant="ghost">
                Upload Permits
              </Button>
            </div>
          </div>
          <div className="h-56 lg:col-span-5 lg:h-full">
            <img
              src="/images/chitwan-safari.jpg"
              alt="Morning wildlife safari habitat in Chitwan National Park"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </Container>

      <GuideDirectory guides={guides} />
    </div>
  );
}
