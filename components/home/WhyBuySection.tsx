"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  HandCoins,
  Leaf,
  PackageOpen,
  RefreshCw,
  Route,
  Timer,
  Truck,
  Users,
  Weight,
  type LucideIcon,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

type PublicStats = {
  verifiedFarmerGroups: number;
  openBatches: number;
  deliveredOrders: number;
  totalOrderedKg: number;
};

type Reason = {
  icon: LucideIcon;
  title: string;
  description: string;
};

const REASONS: Reason[] = [
  {
    icon: HandCoins,
    title: "Fair price for farmers",
    description:
      "No aratdar in between. Farmers know the demand before harvest and get paid on time.",
  },
  {
    icon: Route,
    title: "Traceable to the field",
    description: "Every batch shows the farm, the district and the harvest date.",
  },
  {
    icon: Timer,
    title: "Fresh, not stored for months",
    description:
      "Produce moves from the field to your home within days of harvest.",
  },
];

const numberFormatter = new Intl.NumberFormat("en-US");

function formatKg(value: number) {
  const formatted = Number.isInteger(value)
    ? numberFormatter.format(value)
    : value.toLocaleString("en-US", { maximumFractionDigits: 1 });
  return `${formatted} kg`;
}

export default function WhyBuySection() {
  const [retryCount, setRetryCount] = useState(0);
  const requestKey = `public-stats|${retryCount}`;

  const [state, setState] = useState<{
    key: string;
    stats: PublicStats | null;
    error: boolean;
  }>({ key: "", stats: null, error: false });

  const loading = state.key !== requestKey;

  useEffect(() => {
    const controller = new AbortController();

    apiFetch("/api/stats/public", { auth: false, signal: controller.signal })
      .then((data: PublicStats) => {
        if (!controller.signal.aborted) {
          setState({
            key: requestKey,
            stats: data && typeof data === "object" ? data : null,
            error: !data || typeof data !== "object",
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
        setState({ key: requestKey, stats: null, error: true });
      });

    return () => controller.abort();
  }, [requestKey]);

  const stats = state.stats;

  const cards: { icon: LucideIcon; label: string; value: string | null }[] = [
    {
      icon: Users,
      value: stats ? numberFormatter.format(stats.verifiedFarmerGroups) : null,
      label: "verified farmer groups",
    },
    {
      icon: PackageOpen,
      value: stats ? numberFormatter.format(stats.openBatches) : null,
      label: "batches open now",
    },
    {
      icon: Truck,
      value: stats ? numberFormatter.format(stats.deliveredOrders) : null,
      label: "delivered to homes",
    },
    {
      icon: Weight,
      value: stats ? formatKg(stats.totalOrderedKg) : null,
      label: "total ordered in kg",
    },
  ];

  return (
    <section className="relative overflow-hidden bg-white px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full bg-pear/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-10 h-72 w-72 rounded-full bg-navy/[0.06] blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl">
        <div className="grid gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-14">
          {/* Left: reasons */}
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-navy/10 bg-ghost px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-navy/70">
              <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
              Why KrishiHaat
            </span>

            <h2 className="mt-5 text-3xl font-bold tracking-tight text-navy sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
              Why buy from{" "}
              <span className="relative inline-block">
                <span className="relative z-10">farmers</span>
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-1 z-0 h-3 -rotate-1 rounded-sm bg-pear sm:h-3.5"
                />
              </span>
            </h2>

            <p className="mt-4 max-w-lg text-base text-navy/70 sm:text-lg">
              Every order goes straight to a verified farmer group — no
              middlemen, no hidden markup, just harvest-time freshness.
            </p>

            <ul className="mt-8 space-y-4">
              {REASONS.map((reason, index) => {
                const Icon = reason.icon;
                return (
                  <motion.li
                    key={reason.title}
                    initial={{ opacity: 0, x: -16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.35 }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    className="group flex gap-4 rounded-2xl border border-navy/10 bg-ghost p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-navy/20 hover:bg-white hover:shadow-lg hover:shadow-navy/5 sm:p-5"
                  >
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy text-pear transition-transform duration-300 group-hover:scale-105">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-base font-bold text-navy">
                        {reason.title}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-navy/65">
                        {reason.description}
                      </p>
                    </div>
                  </motion.li>
                );
              })}
            </ul>
          </div>

          {/* Right: live stats board */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="relative overflow-hidden rounded-[2rem] border border-navy/10 bg-navy p-6 text-ghost shadow-[0_28px_70px_-35px_rgba(9,39,66,0.7)] sm:p-8"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full border border-pear/15"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full border border-pear/10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -left-14 h-56 w-56 rounded-full bg-pear/10 blur-3xl"
            />

            <div className="relative flex items-center justify-between gap-3">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-ghost/55">
                KrishiHaat right now
              </p>
              <span className="inline-flex items-center gap-2 rounded-full border border-pear/25 bg-pear/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-pear">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-pear opacity-70" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-pear" />
                </span>
                Live
              </span>
            </div>

            <div className="relative mt-5 grid grid-cols-2 gap-3 sm:gap-4">
              {cards.map((card, index) => {
                const Icon = card.icon;
                return (
                  <motion.div
                    key={card.label}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{ duration: 0.4, delay: 0.1 + index * 0.08 }}
                    className="rounded-2xl border border-ghost/10 bg-ghost/[0.06] p-4 transition-colors duration-300 hover:border-pear/30 hover:bg-ghost/[0.1] sm:p-5"
                  >
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-pear/15 text-pear">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>

                    {loading ? (
                      <span
                        aria-hidden="true"
                        className="mt-4 block h-8 w-24 animate-pulse rounded-lg bg-ghost/15 sm:h-9"
                      />
                    ) : (
                      <p className="mt-4 text-3xl font-bold tracking-tight text-pear sm:text-4xl">
                        {card.value ?? "—"}
                      </p>
                    )}
                    <p className="mt-1.5 text-xs font-medium leading-snug text-ghost/70 sm:text-sm">
                      {card.label}
                    </p>
                  </motion.div>
                );
              })}
            </div>

            {!loading && state.error ? (
              <div className="relative mt-5 flex flex-wrap items-center gap-3 text-xs text-ghost/65">
                <span>Live stats could not be loaded right now.</span>
                <button
                  type="button"
                  onClick={() => setRetryCount((count) => count + 1)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-pear/40 px-3 py-1 font-semibold text-pear transition-colors hover:bg-pear hover:text-navy"
                >
                  <RefreshCw className="h-3 w-3" aria-hidden="true" />
                  Retry
                </button>
              </div>
            ) : (
              <p className="relative mt-5 flex items-center gap-2 text-xs text-ghost/50">
                <Leaf className="h-3.5 w-3.5 text-pear/70" aria-hidden="true" />
                Live numbers from verified farms, open harvests and real orders.
              </p>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
