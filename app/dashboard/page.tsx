"use client";

import { Package, Scale, ShoppingBag, Wallet } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { mockData } from "@/components/dashboard/mockData";

type SessionUser = {
  name?: string;
};

export default function DashboardOverviewPage() {
  const { data: session } = useSession();
  const user = session?.user as SessionUser | undefined;
  const firstName = (user?.name ?? "").trim().split(" ")[0] || "there";

  const stats = [
    {
      label: "Total Orders",
      value: mockData.stats.totalOrders.toLocaleString(),
      icon: ShoppingBag,
    },
    {
      label: "Active Orders",
      value: mockData.stats.activeOrders.toLocaleString(),
      icon: Package,
    },
    {
      label: "Total Kg Purchased",
      value: mockData.stats.totalKgPurchased.toLocaleString(),
      icon: Scale,
    },
    {
      label: "Total Spent (BDT)",
      value: mockData.stats.totalSpent.toLocaleString(),
      icon: Wallet,
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
        Welcome back, {firstName}
      </h1>
      <p className="mt-2 text-sm text-navy/65 sm:text-base">
        Here is your harvest activity at a glance.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-navy/10 bg-white p-5 sm:p-6"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-pear/40 text-navy">
                <Icon className="h-5 w-5" />
              </span>
              <p className="mt-4 text-sm font-medium text-navy/60">
                {stat.label}
              </p>
              <p className="mt-1 text-3xl font-bold tracking-tight text-navy">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
