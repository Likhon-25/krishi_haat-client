import type { Metadata } from "next";
import { Suspense } from "react";
import BatchDetailsClient, {
  BatchDetailsSkeleton,
} from "@/components/batches/BatchDetailsClient";

export const metadata: Metadata = {
  title: "Batch Details | KrishiHaat",
  description: "View harvest batch details and place a farm-direct pre-order.",
};

async function BatchDetailsLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <BatchDetailsClient id={id} />;
}

export default function BatchDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:py-14">
      <Suspense fallback={<BatchDetailsSkeleton />}>
        <BatchDetailsLoader params={params} />
      </Suspense>
    </main>
  );
}
