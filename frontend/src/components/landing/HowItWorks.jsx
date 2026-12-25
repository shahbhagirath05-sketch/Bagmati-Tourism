import Container from "../layout/Container";

const steps = [
  {
    code: "01",
    title: "Filter districts, stays & regional cuisine",
    text: "Start with Kathmandu, Patan, Bhaktapur, Rasuwa, or Chitwan and save promising stops into a multi-day route.",
  },
  {
    code: "02",
    title: "Prepare permits & request a local guide",
    text: "Upload your passport/permit scan to the Permit Vault and book a licensed Bagmati specialist directly.",
  },
  {
    code: "03",
    title: "Share trail updates & launch Maps",
    text: "Edit itineraries from your dashboard anytime, open Google Maps turn-by-turn routes, and review visited places.",
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how"
      className="scroll-mt-16 border-b border-stone-200 bg-white py-12 sm:py-16"
    >
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-xl border border-stone-200 bg-[#faf7f2] p-2.5">
              <img
                src="/images/bhaktapur-heritage.jpg"
                alt="Handcrafted terracotta clay pots drying in Bhaktapur Pottery Square"
                className="aspect-[4/3] w-full rounded-lg object-cover"
              />
              <p className="mt-2.5 px-1 font-mono text-xs text-stone-600">
                Bhaktapur Pottery Square · Traditional Newari Craft District
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-brand-700">
              Journey Workflow
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold text-stone-900 sm:text-4xl">
              Three practical steps from planning to arrival
            </h2>

            <div className="mt-8 space-y-5">
              {steps.map((step) => (
                <div
                  key={step.code}
                  className="flex gap-4 border-b border-stone-200 pb-5 last:border-b-0 last:pb-0"
                >
                  <span className="font-mono text-lg font-bold text-brand-700">
                    {step.code}
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-stone-900">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-stone-600">
                      {step.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
