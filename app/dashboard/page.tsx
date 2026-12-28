"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Package,
  Scale,
  ShoppingBag,
  Sprout,
  Wallet,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { formatHarvestDate } from "@/lib/batches";
import OperatorOverviewPage from "@/app/dashboard/operator/page";
import AdminOverviewPage from "@/app/dashboard/admin/page";

type SessionUser = {
  name?: string;
  role?: string;
};

type BuyerStats = {
  totalOrders: number;
  totalPurchases: number;
  activeOrders: number;
  totalKgPurchased: number;
  totalSpent: number;
};

type RecentOrder = {
  _id: string;
  batchTitle: string;
  cropName?: string;
  image?: string;
  farmName: string;
  quantityKg: number;
  totalAmount: number;
  harvestDate: string;
  status: string;
  paymentStatus: string;
};

const orderStatusClass: Record<string, string> = {
  pending: "bg-slate-100 text-slate-700",
  confirmed: "bg-blue-100 text-blue-700",
  dispatched: "bg-amber-100 text-amber-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-gray-100 text-gray-600",
  failed: "bg-red-100 text-red-700",
};

const orderStatusLabel: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
  failed: "Failed",
};

const paymentStatusClass: Record<string, string> = {
  paid: "bg-green-100 text-green-700",
  unpaid: "bg-slate-100 text-slate-700",
  refund_pending: "bg-amber-100 text-amber-700",
};

const paymentStatusLabel: Record<string, string> = {
  paid: "Paid",
  unpaid: "Unpaid",
  refund_pending: "Refund Pending",
};

export default function DashboardOverviewPage() {
  const { data: session } = useSession();
  const user = session?.user as SessionUser | undefined;

  if (!user) {
    return null;
  }

  if (user.role === "admin") {
    return <AdminOverviewPage />;
  }

  if (user.role === "operator") {
    return <OperatorOverviewPage />;
  }

  return <BuyerOverview user={user} />;
}

function BuyerOverview({ user }: { user: SessionUser }) {
  const firstName = (user.name ?? "").trim().split(" ")[0] || "there";

  const [stats, setStats] = useState<BuyerStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadDashboardData(showLoading: boolean) {
      if (showLoading) {
        setLoading(true);
      }

      try {
        const [statsRes, ordersRes] = await Promise.all([
          apiFetch("/api/users/stats") as Promise<BuyerStats>,
          apiFetch("/api/orders/my") as Promise<RecentOrder[]>,
        ]);

        if (!active) {
          return;
        }

        setStats(statsRes);
        setRecentOrders(Array.isArray(ordersRes) ? ordersRes.slice(0, 5) : []);
        setError("");
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load dashboard data.",
          );
        }
      } finally {
        if (active && showLoading) {
          setLoading(false);
        }
      }
    }

    loadDashboardData(true);

    const refreshOnFocus = () => {
      loadDashboardData(false);
    };
    const refreshOnVisible = () => {
      if (document.visibilityState === "visible") {
        loadDashboardData(false);
      }
    };

    window.addEventListener("focus", refreshOnFocus);
    document.addEventListener("visibilitychange", refreshOnVisible);

    return () => {
      active = false;
      window.removeEventListener("focus", refreshOnFocus);
      document.removeEventListener("visibilitychange", refreshOnVisible);
    };
  }, [retryCount]);

  const statsData: BuyerStats = stats ?? {
    totalOrders: 0,
    totalPurchases: 0,
    activeOrders: 0,
    totalKgPurchased: 0,
    totalSpent: 0,
  };

  const cards = [
    {
      label: "Total Orders",
      value: statsData.totalOrders.toLocaleString("en-US"),
      icon: ShoppingBag,
    },
    {
      label: "Total Purchases",
      value: statsData.totalPurchases.toLocaleString("en-US"),
      icon: CheckCircle2,
    },
    {
      label: "Active Orders",
      value: statsData.activeOrders.toLocaleString("en-US"),
      icon: Package,
    },
    {
      label: "Total Kg Purchased",
      value: statsData.totalKgPurchased.toLocaleString("en-US"),
      icon: Scale,
    },
    {
      label: "Total Spent (BDT)",
      value: statsData.totalSpent.toLocaleString("en-US"),
      icon: Wallet,
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
        Welcome back, {firstName}
      </h1>
      <p className="mt-2 text-sm text-navy/65 sm:text-base">
        Here is your harvest order and purchase summary.
      </p>

      {loading ? (
        <div className="mt-8 space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {Array.from({ length: 5 }, (_, index) => (
              <div
                key={index}
                className="h-32 animate-pulse rounded-2xl border border-navy/10 bg-white p-5"
              />
            ))}
          </div>
          <div className="h-64 animate-pulse rounded-2xl border border-navy/10 bg-white" />
        </div>
      ) : error ? (
        <div
          role="alert"
          className="mt-8 rounded-2xl border border-red-200 bg-red-50 px-6 py-8 text-center"
        >
          <p className="text-sm font-semibold text-red-700">{error}</p>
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
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {cards.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-navy/10 bg-white p-5"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-pear/40 text-navy">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p className="mt-4 text-sm font-medium text-navy/60">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
                    {stat.value}
                  </p>
                </div>
              );
            })}
          </div>

          <section className="mt-8 rounded-2xl border border-navy/10 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-navy">
                  Recent Orders
                </h2>
                <p className="mt-0.5 text-sm text-navy/60">
                  Your latest harvest pre-orders and purchases.
                </p>
              </div>
              <Link
                href="/dashboard/user/orders"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy transition-colors hover:text-navy/75"
              >
                View All Orders
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-navy/15 bg-ghost px-6 py-10 text-center">
                <p className="text-sm font-medium text-navy/70">
                  You have not placed any orders yet.
                </p>
                <Link
                  href="/batches"
                  className="mt-4 inline-flex items-center justify-center rounded-full bg-pear px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-pear/85"
                >
                  Browse Harvest Batches
                </Link>
              </div>
            ) : (
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead className="bg-ghost text-xs font-semibold uppercase tracking-wider text-navy/50">
                    <tr>
                      <th className="px-4 py-3">Batch</th>
                      <th className="px-4 py-3">Quantity</th>
                      <th className="px-4 py-3">Total</th>
                      <th className="px-4 py-3">Harvest Date</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Payment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-navy/10">
                    {recentOrders.map((order) => (
                      <tr key={order._id}>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-navy/10">
                              {order.image ? (
                                <img
                                  src={order.image}
                                  alt={order.batchTitle}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center">
                                  <Sprout
                                    className="h-4 w-4 text-navy/45"
                                    aria-hidden="true"
                                  />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-navy">
                                {order.batchTitle}
                              </p>
                              <p className="truncate text-xs text-navy/55">
                                {order.farmName}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-navy">
                          {order.quantityKg} kg
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-navy">
                          BDT {order.totalAmount.toLocaleString("en-US")}
                        </td>
                        <td className="px-4 py-3.5 text-navy/70">
                          {formatHarvestDate(order.harvestDate)}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${orderStatusClass[order.status] ?? "bg-slate-100 text-slate-700"}`}
                          >
                            {orderStatusLabel[order.status] ?? order.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${paymentStatusClass[order.paymentStatus] ?? "bg-slate-100 text-slate-700"}`}
                          >
                            {paymentStatusLabel[order.paymentStatus] ??
                              order.paymentStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
