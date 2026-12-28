"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle } from "lucide-react";

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order");

  return (
    <div className="mx-auto max-w-lg rounded-3xl border border-navy/10 bg-white p-8 text-center shadow-sm">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-700">
        <AlertCircle className="h-8 w-8" aria-hidden="true" />
      </div>
      <h1 className="mt-5 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
        Payment Cancelled
      </h1>
      <p className="mt-2 text-sm text-navy/70">
        Your payment was not completed and no amount has been charged.
        {orderId ? ` Order reference: ${orderId.slice(-8).toUpperCase()}.` : ""}
      </p>

      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          href="/batches"
          className="inline-flex items-center justify-center rounded-full bg-pear px-6 py-3 text-sm font-semibold text-navy transition-colors hover:bg-pear/85"
        >
          Back to Harvest Batches
        </Link>
        <Link
          href="/dashboard/user/orders"
          className="inline-flex items-center justify-center rounded-full border border-navy/20 px-6 py-3 text-sm font-semibold text-navy transition-colors hover:bg-navy/5"
        >
          My Orders
        </Link>
      </div>
    </div>
  );
}

export default function PaymentCancelPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-14 sm:px-6 lg:py-20">
      <Suspense
        fallback={
          <div className="mx-auto h-64 max-w-lg animate-pulse rounded-3xl border border-navy/10 bg-white" />
        }
      >
        <PaymentCancelContent />
      </Suspense>
    </main>
  );
}
