import Container from "../layout/Container";
import FeatureCard from "./FeatureCard";

const features = [
  {
    title: "13 Bagmati Districts",
    description:
      "Navigate verified heritage squares, alpine passes, and buffer reserves from Dolakha to Chitwan.",
  },
  {
    title: "Verified Stays & Cuisine",
    description:
      "Compare courtyard Newari stays, high-altitude teahouses, and authentic local food spots.",
  },
  {
    title: "Permits & Travel Vault",
    description:
      "Upload TIMS cards, national park permits, and ID documents with real admin verification status.",
  },
  {
    title: "Licensed Field Guides",
    description:
      "Book multilingual trekking and heritage guides, schedule routes, and publish destination reviews.",
  },
];

export default function Features() {
  return (
    <section
      id="features"
      className="scroll-mt-16 border-b border-stone-200 bg-[#f5efe6] py-12 sm:py-16"
    >
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-brand-700">
              Field Capabilities
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold text-stone-900 sm:text-4xl">
              Built for traveling across Province No. 3
            </h2>
          </div>
          <p className="max-w-lg text-sm text-stone-600">
            Practical regional data, PostgreSQL-backed itinerary planning,
            document uploads, and community trail reviews.
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <FeatureCard
              key={feature.title}
              number={index + 1}
              title={feature.title}
              description={feature.description}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
