import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Container from "./Container";
import Button from "../ui/Button";
import Avatar from "../ui/Avatar";
import Logo from "../ui/Logo";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";

const pageLinks = [
  { label: "Destinations", to: "/destinations" },
  { label: "Guides", to: "/guides" },
  { label: "About", to: "/about" },
];

const anchorLinks = [
  { label: "Stays", href: "#stays" },
  { label: "Itinerary", href: "#itinerary" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, isAdmin, logout } = useAuth();
  const isGuideOrAdmin = user?.role === "guide" || isAdmin;
  const toast = useToast();
  const navigate = useNavigate();

  function closeMenu() {
    setOpen(false);
  }

  async function handleLogout() {
    await logout();
    closeMenu();
    toast("Logged out successfully", "info");
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-20 border-b border-stone-200 bg-[#faf7f2]/95 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-brand-700"
        >
          <Logo className="h-9 w-9" />
          <span>
            VisitNepal <span className="text-stone-900">Bagmati</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-5 lg:flex">
          {pageLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="text-sm font-medium text-stone-700 hover:text-brand-700"
            >
              {link.label}
            </Link>
          ))}
          {anchorLinks.map((link) => (
            <a
              key={link.href}
              href={`/${link.href}`}
              className="text-sm font-medium text-stone-600 hover:text-brand-700"
            >
              {link.label}
            </a>
          ))}
          {user && (
            <Link
              to="/documents"
              className="text-sm font-medium text-stone-700 hover:text-brand-700"
            >
              Permits Vault
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          {user ? (
            <>
              <Link
                to="/profile"
                className="flex items-center gap-2 text-sm font-medium text-slate-700 hover:text-brand-700"
              >
                <Avatar user={user} size="sm" />
                <span>{user.name}</span>
              </Link>
              <Button as={Link} to="/dashboard" variant="ghost">
                Dashboard
              </Button>
              {isGuideOrAdmin && (
                <>
                  <Button as={Link} to="/guide" variant="ghost">
                    Guide Portal
                  </Button>
                  <Button as={Link} to="/manage/destinations" variant="ghost">
                    Manage Spots
                  </Button>
                </>
              )}
              {isAdmin && (
                <Button as={Link} to="/admin/users" variant="ghost">
                  Users
                </Button>
              )}
              <Button variant="outline" onClick={handleLogout}>
                Log out
              </Button>
            </>
          ) : (
            <>
              <Button as={Link} to="/login" variant="ghost">
                Log in
              </Button>
              <Button as={Link} to="/register">
                Get started
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="min-h-11 rounded-lg px-4 font-semibold text-stone-700 hover:bg-stone-100 lg:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
        >
          {open ? "Close" : "Menu"}
        </button>
      </Container>

      {open && (
        <div className="border-t border-stone-200 bg-white lg:hidden">
          <Container className="flex flex-col gap-1 py-3">
            {pageLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={closeMenu}
                className="rounded-lg px-3 py-3 text-base font-medium text-stone-700 hover:bg-stone-100"
              >
                {link.label}
              </Link>
            ))}
            {anchorLinks.map((link) => (
              <a
                key={link.href}
                href={`/${link.href}`}
                onClick={closeMenu}
                className="rounded-lg px-3 py-3 text-base text-stone-700 hover:bg-stone-100"
              >
                {link.label}
              </a>
            ))}
            {user && (
              <Link
                to="/documents"
                onClick={closeMenu}
                className="rounded-lg px-3 py-3 text-base font-medium text-stone-700 hover:bg-stone-100"
              >
                Permits Vault
              </Link>
            )}

            <div className="mt-2 flex flex-col gap-2">
              {user ? (
                <>
                  <Link
                    to="/profile"
                    onClick={closeMenu}
                    className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-slate-100"
                  >
                    <Avatar user={user} size="sm" />
                    <span className="font-medium text-slate-700">
                      {user.name}
                    </span>
                  </Link>
                  <Button
                    as={Link}
                    to="/dashboard"
                    variant="outline"
                    onClick={closeMenu}
                  >
                    Dashboard
                  </Button>
                  {isGuideOrAdmin && (
                    <>
                      <Button
                        as={Link}
                        to="/guide"
                        variant="outline"
                        onClick={closeMenu}
                      >
                        Guide Portal
                      </Button>
                      <Button
                        as={Link}
                        to="/manage/destinations"
                        variant="outline"
                        onClick={closeMenu}
                      >
                        Manage Spots
                      </Button>
                    </>
                  )}
                  {isAdmin && (
                    <Button
                      as={Link}
                      to="/admin/users"
                      variant="outline"
                      onClick={closeMenu}
                    >
                      Users
                    </Button>
                  )}
                  <Button onClick={handleLogout}>Log out</Button>
                </>
              ) : (
                <>
                  <Button
                    as={Link}
                    to="/login"
                    variant="outline"
                    onClick={closeMenu}
                  >
                    Log in
                  </Button>
                  <Button
                    as={Link}
                    to="/register"
                    onClick={closeMenu}
                  >
                    Get started
                  </Button>
                </>
              )}
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
