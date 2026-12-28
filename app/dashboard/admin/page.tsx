"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Package,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";

type SessionUser = {
  name?: string;
};

type CategoryRevenue = {
  category: string;
  revenue: number;
  count: number;
};

type AdminStats = {
  totalUsers: number;
  totalOperators: number;
  pendingOperators: number;
  totalBatches: number;
  openBatches: number;
  totalRevenue: number;
  revenueByCategory: CategoryRevenue[];
};

export default function AdminOverviewPage() {
  const { data: session } = useSession();
  const user = session?.user as SessionUser | undefined;
  const firstName = (user?.name ?? "").trim().split(" ")[0] || "Admin";

  const [retryCount, setRetryCount] = useState(0);
  const requestKey = `admin-stats|${retryCount}`;

  const [state, setState] = useState<{
    key: string;
    stats: AdminStats | null;
    error: string;
  }>({ key: "", stats: null, error: "" });

  const loading = state.key !== requestKey;
  const stats = loading ? null : state.stats;
  const error = loading ? "" : state.error;

  useEffect(() => {
    const controller = new AbortController();

    apiFetch("/api/admin/stats", { signal: controller.signal })
      .then((data: AdminStats) => {
        if (!controller.signal.aborted) {
          setState({ key: requestKey, stats: data, error: "" });
        }
      })
      .catch((err: unknown) => {
        if (
          controller.signal.aborted ||
          (err instanceof DOMException && err.name === "AbortError")
        ) {
          return;
        }
        setState({
          key: requestKey,
          stats: null,
          error:
            err instanceof Error
              ? err.message
              : "Failed to load admin analytics.",
        });
      });

    return () => controller.abort();
  }, [requestKey]);

  const maxRevenue = Math.max(
    ...(stats?.revenueByCategory ?? []).map((item) => item.revenue),
    1,
  );

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
            Welcome back, {firstName}
          </h1>
          <p className="mt-2 text-sm text-navy/65 sm:text-base">
            Platform-wide analytics, users, harvests, and revenue at a glance.
          </p>
        </div>
        <Link
          href="/dashboard/admin/users"
          className="inline-flex items-center gap-1.5 rounded-full bg-navy px-5 py-2.5 text-sm font-semibold text-ghost transition-colors hover:bg-navy/90"
        >
          Manage Users
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {loading ? (
        <div className="mt-8 space-y-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="h-36 animate-pulse rounded-2xl border border-navy/10 bg-white"
              />
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-2xl border border-navy/10 bg-white" />
        </div>
      ) : error || !stats ? (
        <div
          role="alert"
          className="mt-8 rounded-2xl border border-red-200 bg-red-50 px-6 py-8 text-center"
        >
          <p className="text-sm font-semibold text-red-700">
            {error || "Could not load analytics."}
          </p>
          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
            className="mt-4 inline-flex items-center justify-center rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-navy/10 bg-white p-5 sm:p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-pear/40 text-navy">
                <Users className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-4 text-sm font-medium text-navy/60">
                Total Users
              </p>
              <p className="mt-1 text-3xl font-bold tracking-tight text-navy">
                {stats.totalUsers.toLocaleString("en-US")}
              </p>
            </div>

            <div className="rounded-2xl border border-navy/10 bg-white p-5 sm:p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-pear/40 text-navy">
                <UserCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-4 text-sm font-medium text-navy/60">
                Total Operators
              </p>
              <p className="mt-1 text-3xl font-bold tracking-tight text-navy">
                {stats.totalOperators.toLocaleString("en-US")}
              </p>
              <p
                className={`mt-2 inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  stats.pendingOperators > 0
                    ? "bg-amber-100 text-amber-800"
                    : "bg-green-100 text-green-700"
                }`}
              >
                {stats.pendingOperators} waiting for verification
              </p>
            </div>

            <div className="rounded-2xl border border-navy/10 bg-white p-5 sm:p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-pear/40 text-navy">
                <Package className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-4 text-sm font-medium text-navy/60">
                Total Batches
              </p>
              <p className="mt-1 text-3xl font-bold tracking-tight text-navy">
                {stats.totalBatches.toLocaleString("en-US")}
              </p>
              <p className="mt-2 text-xs font-medium text-navy/55">
                {stats.openBatches} currently open
              </p>
            </div>

            <div className="rounded-2xl border border-navy/10 bg-white p-5 sm:p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-pear/40 text-navy">
                <Wallet className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-4 text-sm font-medium text-navy/60">
                Total Revenue (BDT)
              </p>
              <p className="mt-1 text-3xl font-bold tracking-tight text-navy">
                {stats.totalRevenue.toLocaleString("en-US")}
              </p>
            </div>
          </div>

          <section className="mt-8 rounded-2xl border border-navy/10 bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy/5 text-navy">
                  <BarChart3 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-lg font-bold tracking-tight text-navy">
                    Revenue by Crop Category
                  </h2>
                  <p className="text-xs text-navy/60">
                    Valid payments aggregated by batch category
                  </p>
                </div>
              </div>
              <Link
                href="/dashboard/admin/transactions"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-navy/75"
              >
                View Transactions
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {stats.revenueByCategory.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-navy/15 bg-ghost px-6 py-12 text-center text-sm text-navy/60">
                No valid payment revenue recorded yet.
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {stats.revenueByCategory.map((item) => {
                  const widthPercent = Math.max(
                    4,
                    Math.round((item.revenue / maxRevenue) * 100),
                  );

                  return (
                    <div key={item.category}>
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <span className="font-semibold text-navy">
                          {item.category}
                        </span>
                        <span className="font-semibold text-navy">
                          BDT {item.revenue.toLocaleString("en-US")}{" "}
                          <span className="font-normal text-navy/55">
                            ({item.count}{" "}
                            {item.count === 1 ? "payment" : "payments"})
                          </span>
                        </span>
                      </div>
                      <div className="mt-1.5 h-3.5 w-full overflow-hidden rounded-full bg-navy/10">
                        <div
                          className="h-full rounded-full bg-navy transition-all duration-500"
                          style={{ width: `${widthPercent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
