import { Link } from "react-router-dom";
import Container from "./Container";
import Logo from "../ui/Logo";

const year = new Date().getFullYear();

export default function Footer() {
  return (
    <footer id="contact" className="border-t border-slate-200 bg-slate-50 py-8">
      <Container className="flex flex-col items-center gap-3 text-center text-sm text-slate-600 sm:flex-row sm:justify-between sm:text-left">
        <div className="flex items-center gap-2.5">
          <Logo className="h-7 w-7" />
          <p>Visit Nepal — Bagmati Pradesh Tourism &amp; Tourist Guide Portal</p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link to="/destinations" className="font-medium text-stone-700 hover:text-brand-700">
            Destinations
          </Link>
          <Link to="/guides" className="font-medium text-stone-700 hover:text-brand-700">
            Guides
          </Link>
          <Link to="/about" className="font-medium text-stone-700 hover:text-brand-700">
            About
          </Link>
          <Link to="/terms" className="font-medium text-stone-700 hover:text-brand-700">
            Terms &amp; Conditions
          </Link>
          <span>&copy; {year} All rights reserved</span>
        </div>
      </Container>
    </footer>
  );
}
