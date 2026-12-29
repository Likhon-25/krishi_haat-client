"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Loader2,
  MapPin,
  ShoppingBag,
  Sparkles,
  Sprout,
  Store,
  Truck,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { formatHarvestDate, type BatchListItem } from "@/lib/batches";
import PreOrderModal from "@/components/batches/PreOrderModal";

type SessionUser = {
  name?: string;
  email?: string;
  phone?: string | null;
  district?: string | null;
  address?: string | null;
  role?: string;
};

type BatchDetailsClientProps = {
  id: string;
};

const statusBadgeStyle: Record<string, string> = {
  open: "bg-green-100 text-green-700",
  dispatched: "bg-amber-100 text-amber-700",
  delivered: "bg-blue-100 text-blue-700",
  cancelled: "bg-gray-100 text-gray-600",
};

const statusLabelMap: Record<string, string> = {
  open: "Open",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export function BatchDetailsSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-4 w-44 rounded bg-navy/10" />
      <div className="mt-6 overflow-hidden rounded-3xl border border-navy/10 bg-white">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="aspect-[4/3] bg-navy/10 lg:col-span-6 lg:aspect-auto lg:min-h-[420px]" />
          <div className="space-y-4 p-6 sm:p-8 lg:col-span-6 lg:p-10">
            <div className="h-3 w-24 rounded bg-navy/10" />
            <div className="h-8 w-3/4 rounded bg-navy/10" />
            <div className="h-9 w-36 rounded bg-navy/10" />
            <div className="h-2.5 w-full rounded-full bg-navy/10" />
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="h-20 rounded-2xl bg-navy/10" />
              <div className="h-20 rounded-2xl bg-navy/10" />
              <div className="h-20 rounded-2xl bg-navy/10" />
              <div className="h-20 rounded-2xl bg-navy/10" />
            </div>
            <div className="h-16 rounded-2xl bg-navy/10" />
            <div className="h-12 w-full rounded-full bg-navy/10" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BatchDetailsClient({ id }: BatchDetailsClientProps) {
  const { data: session, isPending: sessionPending } = useSession();
  const user = session?.user as SessionUser | undefined;

  const [state, setState] = useState<{
    id: string;
    batch: BatchListItem | null;
    error: string;
  }>({ id: "", batch: null, error: "" });
  const [modalOpen, setModalOpen] = useState(false);
  const [nowMs] = useState(() => Date.now());
  const [aiTips, setAiTips] = useState("");
  const [aiTipsLoading, setAiTipsLoading] = useState(false);
  const [aiTipsError, setAiTipsError] = useState("");

  async function handleLoadAiTips() {
    if (!batch || aiTipsLoading || !canUseAiTips) return;
    setAiTipsLoading(true);
    setAiTipsError("");
    try {
      const data = (await apiFetch("/api/ai/storage-tips", {
        method: "POST",
        body: JSON.stringify({
          batchId: batch._id,
          cropName: batch.cropName,
          category: batch.category,
        }),
      })) as { tips?: string };
      setAiTips(data?.tips ?? "");
    } catch (err) {
      setAiTipsError(
        err instanceof Error ? err.message : "Could not load AI tips.",
      );
    } finally {
      setAiTipsLoading(false);
    }
  }

  const loading = state.id !== id;
  const batch = loading ? null : state.batch;
  const error = loading ? "" : state.error;

  useEffect(() => {
    const controller = new AbortController();

    apiFetch(`/api/batches/${id}`, {
      auth: false,
      signal: controller.signal,
    })
      .then((data: BatchListItem) => {
        if (!controller.signal.aborted) {
          setState({ id, batch: data, error: "" });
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
          id,
          batch: null,
          error: err instanceof Error ? err.message : "Failed to load batch.",
        });
      });

    return () => controller.abort();
  }, [id]);

  if (loading) {
    return <BatchDetailsSkeleton />;
  }

  if (error || !batch) {
    return (
      <div className="rounded-3xl border border-navy/10 bg-white px-6 py-16 text-center shadow-sm">
        <p className="text-lg font-bold text-navy">Harvest batch not found</p>
        <p className="mt-2 text-sm text-navy/65">
          {error || "This harvest batch may have been removed."}
        </p>
        <Link
          href="/batches"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-navy px-6 py-2.5 text-sm font-semibold text-ghost transition-colors hover:bg-navy/90"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Harvest Batches
        </Link>
      </div>
    );
  }

  const isSoldOut = batch.availableKg <= 0;
  const harvestTime = new Date(batch.harvestDate).getTime();
  const isHarvestPassed =
    Number.isFinite(harvestTime) && harvestTime <= nowMs;
  const isOpen = batch.status === "open" && !isSoldOut && !isHarvestPassed;
  const deliveryCharge = batch.deliveryCharge ?? 0;
  const totalKg = Math.max(batch.totalKg || 0, batch.availableKg || 0, 1);
  const availablePercent = Math.min(
    100,
    Math.max(0, Math.round((batch.availableKg / totalKg) * 100)),
  );
  const isBuyer = !user?.role || user.role === "user";
  const canUseAiTips = user?.role === "user";

  return (
    <div>
      <Link
        href="/batches"
        className="inline-flex items-center gap-2 text-sm font-semibold text-navy/70 transition-colors hover:text-navy"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Harvest Batches
      </Link>

      <div className="mt-6 overflow-hidden rounded-3xl border border-navy/10 bg-white shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="relative aspect-[4/3] bg-navy/10 lg:col-span-6 lg:aspect-auto lg:min-h-[460px]">
            {batch.image ? (
              <img
                src={batch.image}
                alt={batch.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-navy/10 px-6 text-center">
                <Sprout className="h-14 w-14 text-navy/40" aria-hidden="true" />
                <span className="mt-3 text-base font-semibold text-navy/70">
                  {batch.cropName}
                </span>
              </div>
            )}

            <span className="absolute top-4 left-4 rounded-full bg-ghost/95 px-3 py-1 text-xs font-semibold text-navy shadow-sm">
              {batch.category}
            </span>

            {isSoldOut ? (
              <span className="absolute top-4 right-4 rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white shadow-sm">
                Sold Out
              </span>
            ) : (
              <span
                className={`absolute top-4 right-4 rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${statusBadgeStyle[batch.status] ?? "bg-slate-100 text-slate-700"}`}
              >
                {statusLabelMap[batch.status] ?? batch.status}
              </span>
            )}
          </div>

          <div className="flex flex-col p-6 sm:p-8 lg:col-span-6 lg:p-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-navy/55">
              {batch.cropName}
            </p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              {batch.title}
            </h1>

            <div className="mt-4 flex items-baseline gap-1.5">
              <span className="text-3xl font-bold tracking-tight text-navy">
                BDT {batch.pricePerKg.toLocaleString("en-US")}
              </span>
              <span className="text-sm font-medium text-navy/60">/ kg</span>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-navy">
                  {batch.availableKg.toLocaleString("en-US")} kg available
                </span>
                <span className="text-navy/55">
                  of {batch.totalKg.toLocaleString("en-US")} kg total
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-navy/10">
                <div
                  className={`h-full rounded-full transition-all ${isSoldOut ? "bg-red-500" : "bg-navy"}`}
                  style={{ width: `${availablePercent}%` }}
                />
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-navy/10 bg-ghost p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-medium text-navy/55">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  District
                </div>
                <p className="mt-1 text-sm font-bold text-navy">
                  {batch.district}
                </p>
              </div>

              <div className="rounded-2xl border border-navy/10 bg-ghost p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-medium text-navy/55">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Harvest Date
                </div>
                <p className="mt-1 text-sm font-bold text-navy">
                  {formatHarvestDate(batch.harvestDate)}
                </p>
              </div>

              <div className="rounded-2xl border border-navy/10 bg-ghost p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-medium text-navy/55">
                  <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                  Minimum Order
                </div>
                <p className="mt-1 text-sm font-bold text-navy">
                  {batch.minOrderKg} kg
                </p>
              </div>

              <div className="rounded-2xl border border-navy/10 bg-ghost p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-medium text-navy/55">
                  <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                  Delivery Charge
                </div>
                <p className="mt-1 text-sm font-bold text-navy">
                  {deliveryCharge > 0
                    ? `BDT ${deliveryCharge.toLocaleString("en-US")}`
                    : "Free"}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-3 rounded-2xl border border-navy/10 bg-navy/[0.03] p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy text-ghost">
                <Store className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-navy/55">
                  Verified Farm
                </p>
                <p className="truncate text-sm font-bold text-navy">
                  {batch.farmName}
                </p>
                {batch.operatorName && (
                  <p className="truncate text-xs text-navy/65">
                    Operated by {batch.operatorName}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-auto pt-6">
              {isSoldOut ? (
                <button
                  type="button"
                  disabled
                  className="w-full cursor-not-allowed rounded-full bg-navy/10 px-6 py-3.5 text-sm font-semibold text-navy/45"
                >
                  Sold Out
                </button>
              ) : isHarvestPassed ? (
                <div className="space-y-2">
                  <button
                    type="button"
                    disabled
                    className="w-full cursor-not-allowed rounded-full bg-navy/10 px-6 py-3.5 text-sm font-semibold text-navy/45"
                  >
                    Pre-order Now
                  </button>
                  <p className="text-center text-xs font-medium text-red-600">
                    Harvest date has passed. Pre-orders are closed.
                  </p>
                </div>
              ) : !isOpen ? (
                <div className="rounded-2xl border border-navy/10 bg-navy/5 px-4 py-3 text-center text-sm font-medium text-navy/70">
                  This harvest batch is no longer open for pre-order.
                </div>
              ) : sessionPending ? (
                <div className="h-12 w-full animate-pulse rounded-full bg-navy/10" />
              ) : !user ? (
                <div className="space-y-2">
                  <Link
                    href={`/login?callbackUrl=/batches/${batch._id}`}
                    className="inline-flex w-full items-center justify-center rounded-full bg-pear px-6 py-3.5 text-sm font-semibold text-navy transition-colors hover:bg-pear/85"
                  >
                    Pre-order Now
                  </Link>
                  <p className="text-center text-xs text-navy/55">
                    Sign in as a buyer to confirm your pre-order.
                  </p>
                </div>
              ) : !isBuyer ? (
                <div className="rounded-2xl border border-navy/10 bg-navy/5 px-4 py-3 text-center text-sm font-medium text-navy/70">
                  Only buyer accounts can place pre-orders.
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="w-full rounded-full bg-pear px-6 py-3.5 text-sm font-semibold text-navy transition-colors hover:bg-pear/85"
                >
                  Pre-order Now
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <section className="mt-8 rounded-3xl border border-navy/10 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-lg font-bold tracking-tight text-navy sm:text-xl">
          About This Harvest
        </h2>
        <p className="mt-3 max-w-3xl whitespace-pre-line text-sm leading-relaxed text-navy/75 sm:text-base">
          {batch.description?.trim()
            ? batch.description
            : "Freshly harvested produce directly from the farmer group. Pre-order now to reserve your quantity before harvest day."}
        </p>
      </section>

      <section className="mt-6 rounded-3xl border border-navy/10 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-pear text-navy">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-lg font-bold tracking-tight text-navy">
                Storage Tips &amp; Recipes
              </h2>
              <p className="text-xs text-navy/60">
                AI-powered care and kitchen ideas for {batch.cropName}
              </p>
            </div>
          </div>

          {sessionPending ? (
            <div
              aria-hidden="true"
              className="h-10 w-44 animate-pulse rounded-full bg-navy/10"
            />
          ) : canUseAiTips ? (
            <button
              type="button"
              onClick={() => void handleLoadAiTips()}
              disabled={aiTipsLoading}
              className="inline-flex items-center gap-2 rounded-full bg-navy px-5 py-2.5 text-sm font-semibold text-ghost transition-colors hover:bg-navy/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {aiTipsLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-pear" aria-hidden="true" />
                  {aiTips ? "Refresh Tips" : "Get AI Tips & Recipes"}
                </>
              )}
            </button>
          ) : user ? (
            <p className="rounded-full border border-navy/10 bg-ghost px-4 py-2 text-xs font-medium text-navy/65">
              AI tips &amp; recipes are available for buyer accounts only.
            </p>
          ) : (
            <Link
              href={`/login?callbackUrl=/batches/${batch._id}`}
              className="inline-flex items-center gap-2 rounded-full bg-pear px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-pear/85"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Log in as a buyer for AI Tips
            </Link>
          )}
        </div>

        {aiTipsError && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
          >
            {aiTipsError}
          </div>
        )}

        {aiTips && (
          <div className="mt-4 rounded-2xl border border-navy/10 bg-ghost p-5 text-sm leading-relaxed whitespace-pre-line text-navy/85">
            {aiTips}
          </div>
        )}
      </section>

      {modalOpen && user && (
        <PreOrderModal
          batch={batch}
          user={user}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}
