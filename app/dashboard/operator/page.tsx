"use client";

import { useEffect, useState } from "react";
import { FolderOpen, Layers, Scale, Wallet } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";

type SessionUser = {
  name?: string;
  isVerified?: boolean;
};

type OperatorStats = {
  totalBatches: number;
  openBatches: number;
  totalKgSold: number;
  totalRevenue: number;
};

export default function OperatorOverviewPage() {
  const { data: session } = useSession();
  const user = session?.user as SessionUser | undefined;
  const firstName = (user?.name ?? "").trim().split(" ")[0] || "there";
  const isVerified = Boolean(user?.isVerified);

  const [stats, setStats] = useState<OperatorStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadStats(showLoading: boolean) {
      if (showLoading) {
        setLoading(true);
      }

      try {
        const data = await apiFetch("/api/operator/stats");

        if (!active) {
          return;
        }

        setStats(data);
        setError("");
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load stats.",
          );
        }
      } finally {
        if (active && showLoading) {
          setLoading(false);
        }
      }
    }

    loadStats(true);

    const refreshOnFocus = () => {
      loadStats(false);
    };
    const refreshOnVisible = () => {
      if (document.visibilityState === "visible") {
        loadStats(false);
      }
    };

    window.addEventListener("focus", refreshOnFocus);
    document.addEventListener("visibilitychange", refreshOnVisible);

    return () => {
      active = false;
      window.removeEventListener("focus", refreshOnFocus);
      document.removeEventListener("visibilitychange", refreshOnVisible);
    };
  }, []);

  const cards = [
    {
      label: "Total Batches",
      value: (stats?.totalBatches ?? 0).toLocaleString(),
      icon: Layers,
    },
    {
      label: "Open Batches",
      value: (stats?.openBatches ?? 0).toLocaleString(),
      icon: FolderOpen,
    },
    {
      label: "Total Kg Sold",
      value: (stats?.totalKgSold ?? 0).toLocaleString(),
      icon: Scale,
    },
    {
      label: "Total Revenue (BDT)",
      value: (stats?.totalRevenue ?? 0).toLocaleString(),
      icon: Wallet,
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
        Welcome back, {firstName}
      </h1>
      <p className="mt-2 text-sm text-navy/65 sm:text-base">
        Here is how your harvest batches are doing.
      </p>

      {!isVerified && (
        <div
          role="status"
          className="mt-6 rounded-xl border border-yellow-300 bg-yellow-50 px-4 py-3 text-sm font-medium text-yellow-800"
        >
          Your account is waiting for admin verification. You can create
          batches after you are verified.
        </div>
      )}

      {loading ? (
        <div className="mt-8 rounded-2xl border border-navy/10 bg-white p-6 text-sm text-navy/60">
          Loading...
        </div>
      ) : error ? (
        <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-700">
          {error}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((stat) => {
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
      )}
    </div>
  );
}
