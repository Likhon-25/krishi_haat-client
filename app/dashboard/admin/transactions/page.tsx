"use client";

import { useEffect, useState } from "react";
import { Wallet } from "lucide-react";
import { apiFetch } from "@/lib/api";

type AdminPayment = {
  _id: string;
  tranId: string;
  buyerEmail: string;
  operatorEmail: string;
  cropName: string;
  amount: number;
  currency?: string;
  cardType?: string;
  status: string;
  createdAt?: string;
};

type PaymentsResponse = {
  payments: AdminPayment[];
  totalValidRevenue: number;
};

const statusFilters = [
  { key: "", label: "All" },
  { key: "VALID", label: "VALID" },
  { key: "FAILED", label: "FAILED" },
  { key: "CANCELLED", label: "CANCELLED" },
];

const statusClass: Record<string, string> = {
  VALID: "bg-green-100 text-green-700",
  FAILED: "bg-red-100 text-red-700",
  CANCELLED: "bg-gray-100 text-gray-600",
};

export default function AdminTransactionsPage() {
  const [statusFilter, setStatusFilter] = useState("");
  const requestKey = `admin-payments|${statusFilter}`;

  const [state, setState] = useState<{
    key: string;
    payments: AdminPayment[];
    totalValidRevenue: number;
    error: string;
  }>({ key: "", payments: [], totalValidRevenue: 0, error: "" });

  const loading = state.key !== requestKey;
  const payments = state.payments;
  const totalValidRevenue = state.totalValidRevenue;
  const error = loading ? "" : state.error;

  useEffect(() => {
    const controller = new AbortController();
    const query = statusFilter
      ? `?status=${encodeURIComponent(statusFilter)}`
      : "";

    apiFetch(`/api/admin/payments${query}`, { signal: controller.signal })
      .then((data: PaymentsResponse) => {
        if (!controller.signal.aborted) {
          setState({
            key: requestKey,
            payments: Array.isArray(data?.payments) ? data.payments : [],
            totalValidRevenue: Number(data?.totalValidRevenue ?? 0),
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
          payments: [],
          totalValidRevenue: 0,
          error:
            err instanceof Error
              ? err.message
              : "Failed to load transactions.",
        });
      });

    return () => controller.abort();
  }, [requestKey, statusFilter]);

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
        Transactions
      </h1>
      <p className="mt-1 text-sm text-navy/65">
        Review every payment transaction across the platform.
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-navy/10 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-pear/45 text-navy">
            <Wallet className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-navy/55">
              Total Valid Revenue
            </p>
            <p className="text-2xl font-bold tracking-tight text-navy">
              BDT {totalValidRevenue.toLocaleString("en-US")}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {statusFilters.map((filter) => (
            <button
              key={filter.key || "all"}
              type="button"
              onClick={() => setStatusFilter(filter.key)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                statusFilter === filter.key
                  ? "bg-pear text-navy"
                  : "border border-navy/10 bg-ghost text-navy/70 hover:bg-pear/40 hover:text-navy"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="mt-6 rounded-2xl border border-navy/10 bg-white p-6 text-sm text-navy/60">
          Loading transactions...
        </div>
      ) : error ? (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-700"
        >
          {error}
        </div>
      ) : payments.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-navy/10 bg-white px-6 py-12 text-center text-sm text-navy/60">
          No transactions found.
        </div>
      ) : (
        <>
          <div className="mt-6 hidden rounded-2xl border border-navy/10 bg-white lg:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[960px] text-left text-sm">
                <thead className="bg-ghost text-xs font-semibold uppercase tracking-wider text-navy/50">
                  <tr>
                    <th className="px-5 py-4">Transaction ID</th>
                    <th className="px-5 py-4">Buyer</th>
                    <th className="px-5 py-4">Operator</th>
                    <th className="px-5 py-4">Crop</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Method</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy/10">
                  {payments.map((payment) => (
                    <tr key={payment._id}>
                      <td className="px-5 py-4 font-semibold text-navy">
                        {payment.tranId}
                      </td>
                      <td className="px-5 py-4 text-navy/75">
                        {payment.buyerEmail}
                      </td>
                      <td className="px-5 py-4 text-navy/75">
                        {payment.operatorEmail}
                      </td>
                      <td className="px-5 py-4 text-navy/75">
                        {payment.cropName}
                      </td>
                      <td className="px-5 py-4 font-semibold text-navy">
                        {payment.currency ?? "BDT"}{" "}
                        {payment.amount.toLocaleString("en-US")}
                      </td>
                      <td className="px-5 py-4 text-navy/70">
                        {payment.cardType || "—"}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusClass[payment.status] ?? "bg-slate-100 text-slate-700"}`}
                        >
                          {payment.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-navy/70">
                        {payment.createdAt
                          ? new Date(payment.createdAt).toLocaleDateString(
                              "en-GB",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              },
                            )
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-6 grid gap-4 lg:hidden">
            {payments.map((payment) => (
              <div
                key={payment._id}
                className="rounded-2xl border border-navy/10 bg-white p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-navy">
                      {payment.tranId}
                    </p>
                    <p className="text-xs text-navy/60">{payment.cropName}</p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusClass[payment.status] ?? "bg-slate-100 text-slate-700"}`}
                  >
                    {payment.status}
                  </span>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-navy/10 pt-3 text-xs">
                  <div>
                    <dt className="text-navy/50">Buyer</dt>
                    <dd className="truncate font-semibold text-navy">
                      {payment.buyerEmail}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-navy/50">Operator</dt>
                    <dd className="truncate font-semibold text-navy">
                      {payment.operatorEmail}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-navy/50">Amount</dt>
                    <dd className="font-semibold text-navy">
                      {payment.currency ?? "BDT"}{" "}
                      {payment.amount.toLocaleString("en-US")}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-navy/50">Method</dt>
                    <dd className="font-semibold text-navy">
                      {payment.cardType || "—"}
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
