"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient, useSession } from "@/lib/auth-client";
import { toast } from "@/lib/toast";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Harvest Batches", href: "/batches" },
  { label: "AI Assistant", href: "/assistant" },
  { label: "About", href: "/about" },
];

type SessionUser = {
  name: string;
  email: string;
  image?: string | null;
  role?: string;
};

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const user = session?.user as SessionUser | undefined;
  const displayName = user?.name ?? "";
  const role = user?.role ?? "user";
  const roleLabel =
    role === "admin" ? "Admin" : role === "operator" ? "Operator" : "User";
  const roleClass =
    role === "admin"
      ? "bg-red-100 text-red-700"
      : role === "operator"
        ? "bg-pear text-navy"
        : "bg-navy/10 text-navy";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setUserMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (pathname.startsWith("/dashboard")) {
    return null;
  }

  async function handleSignOut() {
    await authClient.signOut();
    setUserMenuOpen(false);
    setMenuOpen(false);
    toast.success("Logged out.");
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-navy/10 bg-ghost/95 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="flex items-center gap-2 text-2xl font-bold tracking-tight text-navy"
        >
          <span aria-hidden="true">🌿</span>
          KrishiHaat
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  isActive
                    ? "bg-pear text-navy"
                    : "text-navy hover:bg-pear/40"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <div ref={userMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen((open) => !open)}
                aria-label="Open user menu"
                aria-expanded={userMenuOpen}
                className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-navy/15 bg-pear text-sm font-bold text-navy"
              >
                {user.image ? (
                  <img
                    src={user.image}
                    alt={displayName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initials
                )}
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-navy/10 bg-white p-3.5 shadow-xl shadow-navy/10">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-navy">
                        {displayName}
                      </p>
                      <p className="truncate text-xs text-navy/60">
                        {user.email}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${roleClass}`}
                    >
                      {roleLabel}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-col gap-1 border-t border-navy/10 pt-3">
                    <Link
                      href="/dashboard"
                      onClick={() => setUserMenuOpen(false)}
                      className="rounded-lg px-3 py-2 text-sm font-medium text-navy transition-colors hover:bg-pear/40"
                    >
                      Dashboard
                    </Link>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="rounded-lg px-3 py-2 text-left text-sm font-medium text-red-500 transition-colors hover:bg-pear/40"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link
                href="/login"
                className="rounded-full border border-navy px-4 py-2 text-sm font-semibold text-navy transition-colors hover:bg-navy hover:text-ghost"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-navy px-4 py-2 text-sm font-semibold text-ghost transition-colors hover:bg-navy/90"
              >
                Register
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-navy/20 text-navy transition-colors hover:bg-pear md:hidden"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              {menuOpen ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="border-t border-navy/10 bg-ghost px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${
                    isActive
                      ? "bg-pear text-navy"
                      : "text-navy hover:bg-pear/40"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="mt-3 flex flex-col gap-2">
            {user ? (
              <>
                <div className="flex items-center gap-3 rounded-2xl border border-navy/10 bg-white px-4 py-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-navy/15 bg-pear text-sm font-bold text-navy">
                    {user.image ? (
                      <img
                        src={user.image}
                        alt={displayName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      initials
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-navy">
                      {displayName}
                    </p>
                    <p className="truncate text-xs text-navy/60">
                      {user.email}
                    </p>
                  </div>
                  <span
                    className={`ml-auto shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${roleClass}`}
                  >
                    {roleLabel}
                  </span>
                </div>
                <Link
                  href="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-full bg-pear px-4 py-2.5 text-center text-sm font-semibold text-navy transition-colors hover:bg-pear/90"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="rounded-full border border-navy px-4 py-2.5 text-center text-sm font-semibold text-navy transition-colors hover:bg-navy hover:text-ghost"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-full border border-navy px-4 py-2.5 text-center text-sm font-semibold text-navy transition-colors hover:bg-navy hover:text-ghost"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-full bg-navy px-4 py-2.5 text-center text-sm font-semibold text-ghost transition-colors hover:bg-navy/90"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
