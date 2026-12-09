import Container from "../layout/Container";
import FeatureCard from "./FeatureCard";

const features = [
  {
    title: "13 Bagmati Districts",
    description:
      "Filter destinations across Kathmandu, Lalitpur, Bhaktapur, Rasuwa, Chitwan, Dolakha, and more.",
  },
  {
    title: "Stays & Local Food",
    description:
      "Discover heritage hotels, mountain lodges, and regional foods like Juju Dhau and Yak Cheese.",
  },
  {
    title: "Certified Guides",
    description:
      "Browse multilingual licensed trekking, cultural, wildlife, and adventure guides.",
  },
  {
    title: "Saved Itineraries",
    description:
      "Build day-by-day plans, calculate USD/NPR budgets, and save trips to your account.",
  },
];

export default function Features() {
  return (
    <section id="features" className="scroll-mt-16 py-14 sm:py-16">
      <Container>
        <h2 className="text-center text-3xl font-bold text-slate-900 sm:text-4xl">
          Everything for your Bagmati journey
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600">
          One full-stack tourism portal built for travelers exploring Province No. 3 of Nepal.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
