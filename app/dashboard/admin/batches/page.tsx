"use client";

import { useEffect, useState } from "react";
import { Sprout } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatHarvestDate } from "@/lib/batches";

type AdminBatch = {
  _id: string;
  title: string;
  cropName: string;
  category: string;
  image?: string;
  operatorName: string;
  farmName: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  status: string;
};

const statusFilters = [
  { key: "", label: "All" },
  { key: "open", label: "Open" },
  { key: "dispatched", label: "Dispatched" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
];

const statusClass: Record<string, string> = {
  open: "bg-green-100 text-green-700",
  dispatched: "bg-amber-100 text-amber-700",
  delivered: "bg-blue-100 text-blue-700",
  cancelled: "bg-gray-100 text-gray-600",
};

const statusLabel: Record<string, string> = {
  open: "Open",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export default function AdminBatchesPage() {
  const [statusFilter, setStatusFilter] = useState("");
  const requestKey = `admin-batches|${statusFilter}`;

  const [state, setState] = useState<{
    key: string;
    batches: AdminBatch[];
    error: string;
  }>({ key: "", batches: [], error: "" });

  const loading = state.key !== requestKey;
  const batches = state.batches;
  const error = loading ? "" : state.error;

  useEffect(() => {
    const controller = new AbortController();
    const query = statusFilter
      ? `?status=${encodeURIComponent(statusFilter)}`
      : "";

    apiFetch(`/api/admin/batches${query}`, { signal: controller.signal })
      .then((data: AdminBatch[]) => {
        if (!controller.signal.aborted) {
          setState({
            key: requestKey,
            batches: Array.isArray(data) ? data : [],
            error: "",
          });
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
          batches: [],
          error:
            err instanceof Error ? err.message : "Failed to load batches.",
        });
      });

    return () => controller.abort();
  }, [requestKey, statusFilter]);

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
        All Batches
      </h1>
      <p className="mt-1 text-sm text-navy/65">
        Read-only monitor of every harvest batch across the platform.
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        {statusFilters.map((filter) => (
          <button
            key={filter.key || "all"}
            type="button"
            onClick={() => setStatusFilter(filter.key)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              statusFilter === filter.key
                ? "bg-pear text-navy"
                : "border border-navy/10 bg-white text-navy/70 hover:bg-pear/40 hover:text-navy"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="mt-6 rounded-2xl border border-navy/10 bg-white p-6 text-sm text-navy/60">
          Loading batches...
        </div>
      ) : error ? (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-700"
        >
          {error}
        </div>
      ) : batches.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-navy/10 bg-white px-6 py-12 text-center text-sm text-navy/60">
          No batches found.
        </div>
      ) : (
        <>
          <div className="mt-6 hidden rounded-2xl border border-navy/10 bg-white lg:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px] text-left text-sm">
                <thead className="bg-ghost text-xs font-semibold uppercase tracking-wider text-navy/50">
                  <tr>
                    <th className="px-5 py-4">Batch</th>
                    <th className="px-5 py-4">Operator / Farm</th>
                    <th className="px-5 py-4">Crop</th>
                    <th className="px-5 py-4">Harvest Date</th>
                    <th className="px-5 py-4">Sold / Total Kg</th>
                    <th className="px-5 py-4">Price / Kg</th>
                    <th className="px-5 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy/10">
                  {batches.map((batch) => (
                    <tr key={batch._id}>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-navy/10">
                            {batch.image ? (
                              <img
                                src={batch.image}
                                alt={batch.title}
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
                          <span className="font-semibold text-navy">
                            {batch.title}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-navy">
                          {batch.operatorName}
                        </p>
                        <p className="text-xs text-navy/55">{batch.farmName}</p>
                      </td>
                      <td className="px-5 py-4 text-navy/75">
                        {batch.cropName}
                      </td>
                      <td className="px-5 py-4 text-navy/70">
                        {formatHarvestDate(batch.harvestDate)}
                      </td>
                      <td className="px-5 py-4 text-navy">
                        {batch.totalKg - batch.availableKg} / {batch.totalKg} kg
                      </td>
                      <td className="px-5 py-4 font-semibold text-navy">
                        BDT {batch.pricePerKg.toLocaleString("en-US")}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusClass[batch.status] ?? "bg-slate-100 text-slate-700"}`}
                        >
                          {statusLabel[batch.status] ?? batch.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-6 grid gap-4 lg:hidden">
            {batches.map((batch) => (
              <div
                key={batch._id}
                className="rounded-2xl border border-navy/10 bg-white p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-navy">{batch.title}</p>
                    <p className="text-xs text-navy/60">
                      {batch.cropName} · {batch.farmName}
                    </p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusClass[batch.status] ?? "bg-slate-100 text-slate-700"}`}
                  >
                    {statusLabel[batch.status] ?? batch.status}
                  </span>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-navy/10 pt-3 text-xs">
                  <div>
                    <dt className="text-navy/50">Operator</dt>
                    <dd className="font-semibold text-navy">
                      {batch.operatorName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-navy/50">Harvest Date</dt>
                    <dd className="font-semibold text-navy">
                      {formatHarvestDate(batch.harvestDate)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-navy/50">Sold / Total</dt>
                    <dd className="font-semibold text-navy">
                      {batch.totalKg - batch.availableKg} / {batch.totalKg} kg
                    </dd>
                  </div>
                  <div>
                    <dt className="text-navy/50">Price / Kg</dt>
                    <dd className="font-semibold text-navy">
                      BDT {batch.pricePerKg.toLocaleString("en-US")}
                    </dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
