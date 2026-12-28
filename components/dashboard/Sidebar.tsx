"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  CreditCard,
  LayoutDashboard,
  Package,
  PackagePlus,
  Sprout,
  User,
  Users,
  X,
} from "lucide-react";

const userLinks = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Orders", href: "/dashboard/user/orders", icon: Package },
  { label: "Payment History", href: "/dashboard/user/payments", icon: CreditCard },
  { label: "My Profile", href: "/dashboard/profile", icon: User },
];

const operatorLinks = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  {
    label: "Add Batch",
    href: "/dashboard/operator/add-batch",
    icon: PackagePlus,
  },
  { label: "My Batches", href: "/dashboard/operator/my-batches", icon: Package },
  { label: "My Profile", href: "/dashboard/profile", icon: User },
];

const adminLinks = [
  { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
  { label: "Manage Crops", href: "/dashboard/admin/crops", icon: Sprout },
  { label: "Manage Users", href: "/dashboard/admin/users", icon: Users },
  { label: "All Batches", href: "/dashboard/admin/batches", icon: Package },
  {
    label: "Transactions",
    href: "/dashboard/admin/transactions",
    icon: CreditCard,
  },
  { label: "My Profile", href: "/dashboard/profile", icon: User },
];

type SidebarProps = {
  role: string;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
};

export default function Sidebar({
  role,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const pathname = usePathname();

  const links =
    role === "admin"
      ? adminLinks
      : role === "operator"
        ? operatorLinks
        : userLinks;

  return (
    <aside
      className={`fixed left-0 top-16 z-40 flex h-[calc(100vh-4rem)] w-64 shrink-0 flex-col bg-navy text-ghost shadow-2xl shadow-black/30 transition-all duration-200 lg:sticky lg:top-16 lg:z-auto lg:translate-x-0 lg:shadow-none ${
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      } ${collapsed ? "lg:w-20" : "lg:w-64"}`}
    >
      <div className="flex h-16 items-center justify-between border-b border-ghost/10 px-4">
        <Link
          href="/dashboard"
          onClick={onCloseMobile}
          className={`flex items-center gap-2 text-lg font-bold tracking-tight text-ghost ${
            collapsed ? "lg:w-full lg:justify-center" : ""
          }`}
        >
          <span aria-hidden="true">🌿</span>
          <span className={collapsed ? "lg:hidden" : ""}>KrishiHaat</span>
        </Link>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close sidebar"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ghost transition-colors hover:bg-ghost/10 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;

          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onCloseMobile}
              title={link.label}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                collapsed ? "lg:justify-center lg:px-0" : ""
              } ${
                isActive
                  ? "bg-pear text-navy"
                  : "text-ghost/80 hover:bg-ghost/10 hover:text-ghost"
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className={collapsed ? "lg:hidden" : ""}>
                {link.label}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-ghost/10 p-3">
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={`hidden w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-ghost/80 transition-colors hover:bg-ghost/10 hover:text-ghost lg:flex ${
            collapsed ? "justify-center px-0" : ""
          }`}
        >
          {collapsed ? (
            <ChevronRight className="h-5 w-5 shrink-0" />
          ) : (
            <>
              <ChevronLeft className="h-5 w-5 shrink-0" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
