import type { Metadata } from "next";
import { Suspense } from "react";
import BatchesClient, {
  BatchesGridSkeleton,
} from "@/components/batches/BatchesClient";

export const metadata: Metadata = {
  title: "Harvest Batches | KrishiHaat",
  description:
    "Browse open harvests directly from verified farmer groups across Bangladesh.",
};

function BatchesFallback() {
  return (
    <div className="mt-8">
      <div className="h-[78px] animate-pulse rounded-2xl border border-navy/10 bg-white" />
      <div className="mt-8">
        <BatchesGridSkeleton />
      </div>
    </div>
  );
}

export default function BatchesPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 lg:py-16">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-navy sm:text-4xl">
          Harvest Batches
        </h1>
        <p className="mt-3 text-base text-navy/70 sm:text-lg">
          Browse open harvests directly from verified farmer groups across
          Bangladesh and pre-order fresh produce before it is picked.
        </p>
      </div>

      <Suspense fallback={<BatchesFallback />}>
        <BatchesClient />
      </Suspense>
    </main>
  );
}
