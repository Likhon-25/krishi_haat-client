"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { toast } from "@/lib/toast";

type VerifiedOrder = {
  _id: string;
  batchTitle: string;
  cropName: string;
  quantityKg: number;
  totalAmount: number;
  tranId: string;
  deliveryDistrict: string;
};

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order") ?? "";
  const sessionId = searchParams.get("session_id") ?? "";

  const [retryCount, setRetryCount] = useState(0);
  const requestKey = `${orderId}|${sessionId}|${retryCount}`;

  const [state, setState] = useState<{
    key: string;
    order: VerifiedOrder | null;
    error: string;
  }>({ key: "", order: null, error: "" });

  const missingParams = !orderId || !sessionId;
  const loading = !missingParams && state.key !== requestKey;
  const error = missingParams
    ? "Missing payment verification details."
    : loading
      ? ""
      : state.error;
  const order = loading ? null : state.order;

  useEffect(() => {
    if (missingParams) {
      return;
    }

    let active = true;

    apiFetch("/api/payments/verify", {
      method: "POST",
      body: JSON.stringify({ orderId, sessionId }),
    })
      .then((data: { order?: VerifiedOrder }) => {
        if (active) {
          setState({
            key: requestKey,
            order: data?.order ?? null,
            error: data?.order ? "" : "Could not confirm your order details.",
          });
          if (data?.order) {
            toast.success("Payment confirmed!");
          } else {
            toast.error("Could not confirm your order details.");
          }
        }
      })
      .catch((err: unknown) => {
        if (active) {
          const msg =
            err instanceof Error
              ? err.message
              : "Failed to verify your payment.";
          setState({
            key: requestKey,
            order: null,
            error: msg,
          });
          toast.error(msg);
        }
      });

    return () => {
      active = false;
    };
  }, [missingParams, orderId, requestKey, sessionId]);

  if (loading) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-navy/10 bg-white px-6 py-14 text-center shadow-sm">
        <Loader2
          className="mx-auto h-10 w-10 animate-spin text-navy"
          aria-hidden="true"
        />
        <h1 className="mt-4 text-xl font-bold text-navy">
          Confirming your payment...
        </h1>
        <p className="mt-2 text-sm text-navy/65">
          Please wait while we verify your Stripe transaction.
        </p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-red-200 bg-white px-6 py-12 text-center shadow-sm">
        <XCircle
          className="mx-auto h-12 w-12 text-red-600"
          aria-hidden="true"
        />
        <h1 className="mt-4 text-2xl font-bold text-navy">
          Payment Verification Failed
        </h1>
        <p className="mt-2 text-sm text-red-700">{error}</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {!missingParams && (
            <button
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
              className="rounded-full bg-navy px-6 py-2.5 text-sm font-semibold text-ghost transition-colors hover:bg-navy/90"
            >
              Retry
            </button>
          )}
          <Link
            href="/dashboard/user/orders"
            className="rounded-full border border-navy/20 px-6 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-navy/5"
          >
            My Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg rounded-3xl border border-navy/10 bg-white p-8 text-center shadow-sm">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-pear text-navy">
        <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
      </div>
      <h1 className="mt-5 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
        Payment Successful!
      </h1>
      <p className="mt-2 text-sm text-navy/70">
        Your pre-order has been confirmed. Fresh produce will be prepared for
        harvest delivery.
      </p>

      <dl className="mt-6 space-y-2.5 rounded-2xl border border-navy/10 bg-ghost p-4 text-left text-sm">
        <div className="flex items-center justify-between gap-2">
          <dt className="text-navy/60">Transaction ID</dt>
          <dd className="font-semibold text-navy">{order.tranId}</dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="text-navy/60">Harvest Batch</dt>
          <dd className="font-semibold text-navy">{order.batchTitle}</dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="text-navy/60">Quantity</dt>
          <dd className="font-semibold text-navy">{order.quantityKg} kg</dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="text-navy/60">Delivery District</dt>
          <dd className="font-semibold text-navy">{order.deliveryDistrict}</dd>
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-navy/10 pt-2.5 text-base font-bold text-navy">
          <dt>Total Paid</dt>
          <dd>BDT {order.totalAmount.toLocaleString("en-US")}</dd>
        </div>
      </dl>

      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          href="/dashboard/user/orders"
          className="inline-flex items-center justify-center rounded-full bg-pear px-6 py-3 text-sm font-semibold text-navy transition-colors hover:bg-pear/85"
        >
          View My Orders
        </Link>
        <Link
          href="/batches"
          className="inline-flex items-center justify-center rounded-full border border-navy/20 px-6 py-3 text-sm font-semibold text-navy transition-colors hover:bg-navy/5"
        >
          Browse More Batches
        </Link>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-14 sm:px-6 lg:py-20">
      <Suspense
        fallback={
          <div className="mx-auto h-72 max-w-lg animate-pulse rounded-3xl border border-navy/10 bg-white" />
        }
      >
        <PaymentSuccessContent />
      </Suspense>
    </main>
  );
}
