"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { BatchListItem, BatchListResponse } from "@/lib/batches";
import BatchCard, { BatchCardSkeleton } from "@/components/batches/BatchCard";

export default function OpenBatchesSection() {
  const [retryCount, setRetryCount] = useState(0);
  const requestKey = `home-batches|${retryCount}`;

  const [state, setState] = useState<{
    key: string;
    batches: BatchListItem[];
    error: string;
  }>({ key: "", batches: [], error: "" });

  const loading = state.key !== requestKey;
  const batches = state.batches;
  const error = loading ? "" : state.error;

  useEffect(() => {
    const controller = new AbortController();

    apiFetch("/api/batches?sort=latest&limit=6&inStock=true", {
      auth: false,
      signal: controller.signal,
    })
      .then((data: BatchListResponse) => {
        if (controller.signal.aborted) {
          return;
        }
        setState({
          key: requestKey,
          batches: Array.isArray(data?.batches) ? data.batches.slice(0, 6) : [],
          error: "",
        });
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
            err instanceof Error
              ? err.message
              : "Failed to load open harvest batches.",
        });
      });

    return () => controller.abort();
  }, [requestKey]);

  return (
    <section className="w-full bg-white px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-navy lg:text-4xl">
              Open Harvest Batches
            </h2>
            <p className="mt-3 max-w-xl text-base text-navy/70 sm:text-lg">
              Pre-order fresh upcoming harvests directly from verified farmer
              groups.
            </p>
          </div>
          <Link
            href="/batches"
            className="inline-flex items-center gap-2 rounded-full border border-navy/20 px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-pear hover:border-pear"
          >
            View All Batches
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10">
          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }, (_, index) => (
                <BatchCardSkeleton key={index} />
              ))}
            </div>
          ) : error ? (
            <div
              role="alert"
              className="rounded-2xl border border-red-200 bg-red-50 px-6 py-8 text-center"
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
          ) : batches.length === 0 ? (
            <div className="rounded-2xl border border-navy/10 bg-ghost px-6 py-12 text-center">
              <p className="text-base font-medium text-navy/75">
                No harvests are open right now. Check back soon.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {batches.map((batch, index) => (
                <motion.div
                  key={batch._id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.35, delay: index * 0.06 }}
                  whileHover={{ y: -4 }}
                  className="h-full"
                >
                  <BatchCard batch={batch} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
