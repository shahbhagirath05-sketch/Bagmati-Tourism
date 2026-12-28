import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Container from "./Container";
import Button from "../ui/Button";
import Avatar from "../ui/Avatar";
import Logo from "../ui/Logo";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";

const links = [
  { label: "Destinations", href: "#destinations" },
  { label: "Stays", href: "#stays" },
  { label: "Food", href: "#cuisine" },
  { label: "Map", href: "#map" },
  { label: "Itinerary", href: "#itinerary" },
  { label: "Guides", href: "#guides" },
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
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <Container className="flex h-16 items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-xl font-bold text-brand-700"
        >
          <Logo className="h-9 w-9" />
          <span>
            VisitNepal <span className="text-slate-900">Bagmati</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-5 md:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={`/${link.href}`}
              className="text-sm font-medium text-slate-600 hover:text-brand-700"
            >
              {link.label}
            </a>
          ))}
          <Link
            to="/about"
            className="text-sm font-medium text-slate-600 hover:text-brand-700"
          >
            About
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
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
          className="min-h-11 rounded-lg px-4 font-semibold text-slate-700 hover:bg-slate-100 md:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
        >
          {open ? "Close" : "Menu"}
        </button>
      </Container>

      {open && (
        <div className="border-t border-slate-200 bg-white md:hidden">
          <Container className="flex flex-col gap-1 py-3">
            {links.map((link) => (
              <a
                key={link.href}
                href={`/${link.href}`}
                onClick={closeMenu}
                className="rounded-lg px-3 py-3 text-base text-slate-700 hover:bg-slate-100"
              >
                {link.label}
              </a>
            ))}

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
