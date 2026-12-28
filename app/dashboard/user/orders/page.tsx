"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";

const filters = [
  "All",
  "Confirmed",
  "Dispatched",
  "Delivered",
  "Cancelled",
  "Failed",
];

const orderStatusClass: Record<string, string> = {
  Confirmed: "bg-blue-100 text-blue-700",
  Dispatched: "bg-amber-100 text-amber-700",
  Delivered: "bg-green-100 text-green-700",
  Cancelled: "bg-gray-100 text-gray-600",
  Failed: "bg-red-100 text-red-700",
  Pending: "bg-slate-100 text-slate-700",
};

const paymentStatusClass: Record<string, string> = {
  Paid: "bg-green-100 text-green-700",
  Unpaid: "bg-slate-100 text-slate-700",
  "Refund Pending": "bg-amber-100 text-amber-700",
};

const orderStatusLabel: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
  failed: "Failed",
};

const paymentStatusLabel: Record<string, string> = {
  paid: "Paid",
  unpaid: "Unpaid",
  refund_pending: "Refund Pending",
};

export default function OrdersPage() {
  const { data: session, isPending } = useSession();

  const [filtersActive, setFiltersActive] = useState<string[]>(["All"]);
  const [orders, setOrders] = useState<any[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOrders() {
      try {
        const data = await apiFetch("/api/orders/my") as any[];
        setOrders(data);
        setError("");
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load orders.",
        );
      }
    }

    if (!isPending) {
      loadOrders();
    }
  }, [isPending]);

  const applyFilter = (filter: string) => {
    if (filter === "All") {
      setFiltersActive(["All"]);
    } else {
      setFiltersActive([filter]);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
        My Orders
      </h1>

      {isPending && (
        <div className="mt-6 rounded-2xl border border-navy/10 bg-white p-6 text-sm text-navy/60">
          Loading...
        </div>
      )}

      {error && !isPending && (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {filtersActive.map((filter) => (
        <button
          key={filter}
          type="button"
          className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
            filter === "All"
              ? "bg-pear text-navy"
              : "border border-navy/10 bg-white text-navy/70 hover:bg-pear/40 hover:text-navy"
          }`}
          onClick={() => applyFilter(filter)}
        >
          {filter}
        </button>
      ))}

      {!isPending && (
        <div>
          {orders.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-navy/10 bg-white p-6 text-sm text-navy/60">
              No orders yet
            </div>
          ) : (
            <>
              <div className="mt-6 hidden rounded-2xl border border-navy/10 bg-white md:block">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[900px] text-left text-sm">
                    <thead className="bg-ghost text-xs font-semibold uppercase tracking-wider text-navy/50">
                      <tr>
                        <th className="px-5 py-4">Image</th>
                        <th className="px-5 py-4">Batch</th>
                        <th className="px-5 py-4">Farm</th>
                        <th className="px-5 py-4">Kg</th>
                        <th className="px-5 py-4">Total</th>
                        <th className="px-5 py-4">Harvest Date</th>
                        <th className="px-5 py-4">Order Status</th>
                        <th className="px-5 py-4">Payment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-navy/10">
                      {orders.map((order) => (
                        <tr key={order._id}>
                          <td className="px-5 py-4">
                            {order.image ? (
                              <Image
                                src={order.image}
                                alt={order.batchTitle}
                                width={48}
                                height={48}
                                className="h-12 w-12 rounded-xl object-cover"
                              />
                            ) : (
                              <div className="h-12 w-12 rounded-xl bg-navy/10" />
                            )}
                          </td>
                          <td className="px-5 py-4 font-semibold text-navy">
                            {order.batchTitle}
                          </td>
                          <td className="px-5 py-4 text-navy/70">{order.farmName}</td>
                          <td className="px-5 py-4 text-navy">{order.quantityKg} kg</td>
                          <td className="px-5 py-4 font-semibold text-navy">
                            BDT {order.totalAmount.toLocaleString()}
                          </td>
                          <td className="px-5 py-4 text-navy/70">
                            {order.harvestDate}
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${orderStatusClass[order.status] ?? "bg-slate-100 text-slate-700"}`}
                            >
                              {orderStatusLabel[order.status] ?? order.status}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${paymentStatusClass[order.paymentStatus] ?? "bg-slate-100 text-slate-700"}`}
                            >
                              {paymentStatusLabel[order.paymentStatus] ?? order.paymentStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-6 grid gap-4 md:hidden">
                {orders.map((order) => (
                  <div
                    key={order._id}
                    className="rounded-2xl border border-navy/10 bg-white p-4"
                  >
                    <div className="flex items-start gap-3">
                      {order.image ? (
                        <Image
                          src={order.image}
                          alt={order.batchTitle}
                          width={56}
                          height={56}
                          className="h-14 w-14 shrink-0 rounded-xl object-cover"
                        />
                      ) : (
                        <div className="h-14 w-14 shrink-0 rounded-xl bg-navy/10" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-navy">{order.batchTitle}</p>
                        <p className="text-sm text-navy/65">{order.farmName}</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${orderStatusClass[order.status] ?? "bg-slate-100 text-slate-700"}`}
                          >
                            {orderStatusLabel[order.status] ?? order.status}
                          </span>
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${paymentStatusClass[order.paymentStatus] ?? "bg-slate-100 text-slate-700"}`}
                          >
                            {paymentStatusLabel[order.paymentStatus] ?? order.paymentStatus}
                          </span>
                        </div>
                      </div>
                    </div>

                    <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-navy/10 pt-4 text-sm">
                      <div>
                        <dt className="text-xs text-navy/50">Quantity</dt>
                        <dd className="mt-0.5 font-semibold text-navy">
                          {order.quantityKg} kg
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-navy/50">Total Amount</dt>
                        <dd className="mt-0.5 font-semibold text-navy">
                          BDT {order.totalAmount.toLocaleString()}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-navy/50">Harvest Date</dt>
                        <dd className="mt-0.5 font-semibold text-navy">
                          {order.harvestDate}
                        </dd>
                      </div>
                    </dl>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}