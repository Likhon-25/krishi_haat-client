"use client";

import Link from "next/link";
import { Home, Menu } from "lucide-react";

type TopBarUser = {
  name: string;
  image?: string | null;
  role?: string;
};

type TopBarProps = {
  user: TopBarUser;
  onMenuClick: () => void;
};

export default function TopBar({ user, onMenuClick }: TopBarProps) {
  const displayName = user.name ?? "";
  const role = user.role ?? "user";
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

  return (
    <header className="sticky top-16 z-30 flex items-center justify-between gap-3 border-b border-navy/10 bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open sidebar"
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-navy/15 text-navy transition-colors hover:bg-pear/40 lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="flex min-w-0 flex-1 items-center justify-end gap-2 sm:gap-4">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          {user.image ? (
            <img
              src={user.image}
              alt={displayName}
              className="h-9 w-9 shrink-0 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pear text-sm font-bold text-navy">
              {initials}
            </span>
          )}
          <span className="truncate text-sm font-semibold text-navy">
            {displayName}
          </span>
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${roleClass}`}
          >
            {roleLabel}
          </span>
        </div>

        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-navy/15 px-3 py-2 text-xs font-semibold text-navy transition-colors hover:bg-pear/40 sm:px-4 sm:text-sm"
        >
          <Home className="h-4 w-4" />
          Back to Home
        </Link>
      </div>
    </header>
  );
}
