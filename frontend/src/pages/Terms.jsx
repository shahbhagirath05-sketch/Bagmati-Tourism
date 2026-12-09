import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";

const sections = [
  {
    title: "1. Acceptance of Terms",
    body: "By accessing or creating an account on Visit Nepal — Bagmati Pradesh Tourism Portal, you agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, please discontinue use of the portal.",
  },
  {
    title: "2. Account & Saved Itineraries",
    body: "You are responsible for maintaining the confidentiality of your account credentials and for all activities under your account. Trip itineraries and travel notes saved through the portal are stored in our database to let you access them across sessions.",
  },
  {
    title: "3. Tourism, Guide & Stay Information",
    body: "District highlights, heritage site details, accommodations, local food listings, and certified guide directories are provided for informational and trip-planning purposes. Opening hours, permit fees, weather conditions, and availability may change without prior notice.",
  },
  {
    title: "4. Trekking & Travel Safety",
    body: "High-altitude routes in Bagmati Pradesh—including Langtang Valley and Gosaikunda Lake—carry inherent weather and altitude risks. Travelers are advised to hire licensed guides, obtain required TIMS and national park permits, and follow local authority advisories.",
  },
  {
    title: "5. Budget & Currency Estimates",
    body: "Estimated trip costs and USD/NPR conversions inside the Itinerary Builder are approximate planning figures and do not represent guaranteed prices or binding booking quotes.",
  },
  {
    title: "6. Acceptable Use",
    body: "You agree not to misuse the portal, attempt unauthorized access to protected routes, disrupt backend services, or submit false or harmful content.",
  },
  {
    title: "7. Privacy & Cookies",
    body: "Authentication uses secure HTTP-only cookies to keep your session signed in. We only collect the account details required to provide registration, login, and saved itinerary features.",
  },
  {
    title: "8. Changes to These Terms",
    body: "We may update these Terms and Conditions from time to time as new portal features are introduced. Continued use of the application after updates constitutes acceptance of the revised terms.",
  },
];

export default function Terms() {
  return (
    <section className="bg-slate-50 py-12 sm:py-16">
      <Container className="max-w-3xl">
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-10">
          <p className="inline-block rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700">
            Legal &amp; Portal Guidelines
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Terms and Conditions
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Last updated: December 2026 &middot; Visit Nepal — Bagmati Pradesh Tourism Portal
          </p>

          <div className="mt-8 space-y-6">
            {sections.map((section) => (
              <div key={section.title} className="border-b border-slate-100 pb-5 last:border-b-0 last:pb-0">
                <h2 className="text-lg font-semibold text-slate-900">
                  {section.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                  {section.body}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-200 pt-6">
            <Button as={Link} to="/register">
              Create an account
            </Button>
            <Button as={Link} to="/" variant="outline">
              Back to home
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
