import Container from "../layout/Container";

const steps = [
  {
    title: "Pick destinations & food",
    text: "Filter Bagmati Pradesh temples, treks, stays, and local dishes by district.",
  },
  {
    title: "Build your day-by-day plan",
    text: "Add spots or custom activities to specific days and track your USD/NPR budget.",
  },
  {
    title: "Save & navigate",
    text: "Create an account to store itineraries in PostgreSQL and launch Google Maps routes.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-16 bg-slate-50 py-14 sm:py-16">
      <Container>
        <h2 className="text-center text-3xl font-bold text-slate-900 sm:text-4xl">
          How it works
        </h2>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {steps.map((step, index) => (
            <div key={step.title} className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 text-lg font-bold text-white">
                {index + 1}
              </div>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                {step.title}
              </h3>
              <p className="mt-2 text-slate-600">{step.text}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
