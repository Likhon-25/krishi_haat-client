"use client";

import { Package, Scale, ShoppingBag, Wallet } from "lucide-react";
import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";

type SessionUser = {
  name?: string;
};

export default function DashboardOverviewPage() {
  const { data: session } = useSession();
  const user = session?.user as SessionUser | undefined;
  const firstName = (user?.name ?? "").trim().split(" ")[0] || "there";

  const [stats, setStats] = useState<{
    totalOrders: number;
    activeOrders: number;
    totalKgPurchased: number;
    totalSpent: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadStats() {
    setLoading(true);
    try {
      const data = await fetch(
        process.env.NEXT_PUBLIC_API_URL + "/api/user/stats",
        {
          credentials: "include",
        },
      ).then((res) => {
        if (!res.ok) throw new Error("Failed to load stats");
        return res.json();
      });
      setStats(data);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load stats.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (session?.user) {
      loadStats();
    }
  }, [session?.user]);

  const refreshOnFocus = () => {
    if (session?.user) {
      loadStats();
    }
  };
  const refreshOnVisible = () => {
    if (session?.user && document.visibilityState === "visible") {
      loadStats();
    }
  };

  window.addEventListener("focus", refreshOnFocus);
  window.addEventListener("visibilitychange", refreshOnVisible);

  if (!session?.user) {
    return null;
  }

  const statsData = stats ?? { totalOrders: 0, activeOrders: 0, totalKgPurchased: 0, totalSpent: 0 };

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
        Welcome back, {firstName}
      </h1>
      <p className="mt-2 text-sm text-navy/65 sm:text-base">
        Here is your harvest activity at a glance.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Orders", value: statsData.totalOrders.toLocaleString(), icon: ShoppingBag },
          { label: "Active Orders", value: statsData.activeOrders.toLocaleString(), icon: Package },
          { label: "Total Kg Purchased", value: statsData.totalKgPurchased.toLocaleString(), icon: Scale },
          { label: "Total Spent (BDT)", value: statsData.totalSpent.toLocaleString(), icon: Wallet },
        ].map((stat) => {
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