import Link from "next/link";
import { Calendar, MapPin, Package, Sprout, Store } from "lucide-react";
import {
  formatHarvestDate,
  formatPricePerKg,
  type BatchListItem,
} from "@/lib/batches";

type BatchCardProps = {
  batch: BatchListItem;
};

export default function BatchCard({ batch }: BatchCardProps) {
  const isSoldOut = batch.availableKg <= 0;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-navy/10 bg-white transition-shadow hover:shadow-lg hover:shadow-navy/5">
      <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-navy/10">
        {batch.image ? (
          <img
            src={batch.image}
            alt={batch.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-navy/10 px-4 text-center">
            <Sprout className="h-9 w-9 text-navy/45" aria-hidden="true" />
            <span className="mt-2 text-sm font-semibold text-navy/75">
              {batch.cropName}
            </span>
          </div>
        )}

        <span className="absolute top-3 left-3 rounded-full bg-ghost/95 px-2.5 py-1 text-xs font-semibold text-navy shadow-sm">
          {batch.category}
        </span>

        {isSoldOut && (
          <span className="absolute top-3 right-3 rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white shadow-sm">
            Sold Out
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-navy/55">
          {batch.cropName}
        </p>
        <h2 className="mt-1 line-clamp-2 text-lg font-bold leading-snug text-navy">
          {batch.title}
        </h2>

        <p className="mt-3 text-base font-bold text-navy">
          {formatPricePerKg(batch.pricePerKg)}
        </p>

        <ul className="mt-3 space-y-1.5 text-sm text-navy/75">
          <li className="flex items-center gap-2">
            <MapPin
              className="h-4 w-4 shrink-0 text-navy/45"
              aria-hidden="true"
            />
            <span className="truncate">{batch.district}</span>
          </li>
          <li className="flex items-center gap-2">
            <Calendar
              className="h-4 w-4 shrink-0 text-navy/45"
              aria-hidden="true"
            />
            <span>{formatHarvestDate(batch.harvestDate)}</span>
          </li>
          <li className="flex items-center gap-2">
            <Package
              className="h-4 w-4 shrink-0 text-navy/45"
              aria-hidden="true"
            />
            <span>
              {batch.availableKg.toLocaleString("en-US")} kg available
            </span>
          </li>
          <li className="flex items-center gap-2">
            <Store
              className="h-4 w-4 shrink-0 text-navy/45"
              aria-hidden="true"
            />
            <span className="truncate">{batch.farmName}</span>
          </li>
        </ul>

        <div className="mt-auto pt-5">
          {isSoldOut ? (
            <button
              type="button"
              disabled
              className="inline-flex w-full cursor-not-allowed items-center justify-center rounded-full bg-navy/10 px-5 py-2.5 text-sm font-semibold text-navy/45"
            >
              View Details
            </button>
          ) : (
            <Link
              href={`/batches/${batch._id}`}
              className="inline-flex w-full items-center justify-center rounded-full bg-pear px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-pear/85"
            >
              View Details
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

export function BatchCardSkeleton() {
  return (
    <div
      className="flex h-full animate-pulse flex-col overflow-hidden rounded-2xl border border-navy/10 bg-white"
      aria-hidden="true"
    >
      <div className="aspect-[4/3] w-full shrink-0 bg-navy/10" />
      <div className="flex flex-1 flex-col p-5">
        <div className="h-3 w-20 rounded bg-navy/10" />
        <div className="mt-2 h-5 w-4/5 rounded bg-navy/10" />
        <div className="mt-1.5 h-5 w-3/5 rounded bg-navy/10" />
        <div className="mt-4 h-5 w-28 rounded bg-navy/10" />
        <div className="mt-4 space-y-2">
          <div className="h-4 w-2/3 rounded bg-navy/10" />
          <div className="h-4 w-1/2 rounded bg-navy/10" />
          <div className="h-4 w-3/5 rounded bg-navy/10" />
          <div className="h-4 w-2/3 rounded bg-navy/10" />
        </div>
        <div className="mt-auto pt-5">
          <div className="h-10 w-full rounded-full bg-navy/10" />
        </div>
      </div>
    </div>
  );
}
