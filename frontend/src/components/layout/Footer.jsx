import { Link } from "react-router-dom";
import Container from "./Container";

const year = new Date().getFullYear();

export default function Footer() {
  return (
    <footer id="contact" className="border-t border-slate-200 bg-slate-50 py-8">
      <Container className="flex flex-col items-center gap-3 text-center text-sm text-slate-600 sm:flex-row sm:justify-between sm:text-left">
        <p>Visit Nepal — Bagmati Pradesh Tourism &amp; Tourist Guide Portal</p>
        <div className="flex items-center gap-4">
          <Link to="/terms" className="font-medium text-slate-700 hover:text-brand-700">
            Terms &amp; Conditions
          </Link>
          <span>&copy; {year} All rights reserved</span>
        </div>
      </Container>
    </footer>
  );
}
