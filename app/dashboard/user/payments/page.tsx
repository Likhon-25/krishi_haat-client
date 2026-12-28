"use client";

import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";

type PaymentItem = {
  _id: string;
  tranId: string;
  valId?: string;
  batchTitle?: string;
  cropName?: string;
  amount?: number;
  totalAmount?: number;
  currency?: string;
  status?: string;
  paymentStatus?: string;
  cardType?: string;
  method?: string;
  createdAt?: string;
};

const paymentStatusClass: Record<string, string> = {
  VALID: "bg-green-100 text-green-700",
  FAILED: "bg-red-100 text-red-700",
  CANCELLED: "bg-gray-100 text-gray-600",
  paid: "bg-green-100 text-green-700",
  unpaid: "bg-slate-100 text-slate-700",
  refund_pending: "bg-amber-100 text-amber-700",
};

const paymentStatusLabel: Record<string, string> = {
  VALID: "Paid",
  FAILED: "Failed",
  CANCELLED: "Cancelled",
  paid: "Paid",
  unpaid: "Unpaid",
  refund_pending: "Refund Pending",
};

function formatAmount(payment: PaymentItem): string {
  const value = payment.amount ?? payment.totalAmount;
  const currency = payment.currency ?? "BDT";
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "N/A";
  }
  return `${currency} ${value.toLocaleString("en-US")}`;
}

export default function PaymentsPage() {
  const { isPending } = useSession();

  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadPayments() {
      if (isPending) return;
      try {
        const data = (await apiFetch("/api/payments/my")) as PaymentItem[];
        if (active) {
          setPayments(Array.isArray(data) ? data : []);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load payments.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    if (!isPending) {
      loadPayments();
    }

    return () => {
      active = false;
    };
  }, [isPending]);

  if (isPending || loading) {
    return (
      <div className="mt-6 rounded-2xl border border-navy/10 bg-white p-6 text-sm text-navy/60">
        Loading...
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-700">
        {error}
      </div>
    );
  }

  if (payments.length === 0) {
    return (
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
          Payment History
        </h1>
        <div className="mt-6 rounded-2xl border border-navy/10 bg-white p-6 text-sm text-navy/60">
          No payments yet
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
        Payment History
      </h1>

      <div className="mt-6 hidden rounded-2xl border border-navy/10 bg-white md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-ghost text-xs font-semibold uppercase tracking-wider text-navy/50">
              <tr>
                <th className="px-5 py-4">Batch / Crop</th>
                <th className="px-5 py-4">Amount</th>
                <th className="px-5 py-4">Transaction ID</th>
                <th className="px-5 py-4">Method</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/10">
              {payments.map((payment) => {
                const statusKey = payment.status ?? payment.paymentStatus ?? "";
                const method = payment.cardType ?? payment.method ?? "—";

                return (
                  <tr key={payment._id}>
                    <td className="px-5 py-4 font-semibold text-navy">
                      {payment.batchTitle || payment.cropName || "—"}
                    </td>
                    <td className="px-5 py-4 font-semibold text-navy">
                      {formatAmount(payment)}
                    </td>
                    <td className="px-5 py-4 text-navy/70">
                      {payment.tranId}
                    </td>
                    <td className="px-5 py-4 text-navy/70">{method}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${paymentStatusClass[statusKey] ?? "bg-slate-100 text-slate-700"}`}
                      >
                        {paymentStatusLabel[statusKey] ?? (statusKey || "—")}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-navy/70">
                      {payment.createdAt
                        ? new Date(payment.createdAt).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:hidden">
        {payments.map((payment) => {
          const statusKey = payment.status ?? payment.paymentStatus ?? "";
          const method = payment.cardType ?? payment.method ?? "—";

          return (
            <div
              key={payment._id}
              className="rounded-2xl border border-navy/10 bg-white p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-navy">
                    {payment.batchTitle || payment.cropName || "—"}
                  </p>
                  <p className="mt-0.5 text-sm text-navy/65">
                    {payment.tranId}
                  </p>
                </div>
                <span
                  className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${paymentStatusClass[statusKey] ?? "bg-slate-100 text-slate-700"}`}
                >
                  {paymentStatusLabel[statusKey] ?? (statusKey || "—")}
                </span>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-navy/10 pt-4 text-sm">
                <div>
                  <dt className="text-xs text-navy/50">Amount</dt>
                  <dd className="mt-0.5 font-semibold text-navy">
                    {formatAmount(payment)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-navy/50">Method</dt>
                  <dd className="mt-0.5 font-semibold text-navy">{method}</dd>
                </div>
                <div>
                  <dt className="text-xs text-navy/50">Date</dt>
                  <dd className="mt-0.5 font-semibold text-navy">
                    {payment.createdAt
                      ? new Date(payment.createdAt).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : "—"}
                  </dd>
                </div>
              </dl>
            </div>
          );
        })}
      </div>
    </div>
  );
}