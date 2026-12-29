"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Apple,
  ArrowUpRight,
  Bean,
  Candy,
  Carrot,
  ChevronDown,
  ChevronUp,
  CookingPot,
  Droplets,
  Flame,
  Flower2,
  Leaf,
  LayoutGrid,
  Nut,
  Package,
  Wheat,
  type LucideIcon,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { CROP_CATEGORIES, type CropCategory } from "@/lib/batches";

type CropItem = {
  _id: string;
  name: string;
  isActive?: boolean;
};

type CategoryTheme = {
  icon: LucideIcon;
  tile: string;
  tagline: string;
};

const CATEGORY_THEMES: Record<CropCategory, CategoryTheme> = {
  Vegetables: {
    icon: Carrot,
    tile: "from-emerald-100 to-lime-100 text-emerald-700",
    tagline: "Fresh greens & roots",
  },
  Fruits: {
    icon: Apple,
    tile: "from-rose-100 to-orange-100 text-rose-600",
    tagline: "Sweet seasonal fruits",
  },
  "Rice & Paddy": {
    icon: Wheat,
    tile: "from-amber-100 to-yellow-50 text-amber-700",
    tagline: "Aromatic rice & paddy",
  },
  Pulses: {
    icon: Bean,
    tile: "from-lime-100 to-green-50 text-lime-700",
    tagline: "Dal & protein-rich pulses",
  },
  Spices: {
    icon: Flame,
    tile: "from-red-100 to-orange-50 text-red-600",
    tagline: "Bold spices & aromatics",
  },
  Oilseeds: {
    icon: Droplets,
    tile: "from-yellow-100 to-amber-50 text-yellow-700",
    tagline: "Mustard & oil seeds",
  },
  "Cereals & Grains": {
    icon: CookingPot,
    tile: "from-orange-100 to-amber-50 text-orange-700",
    tagline: "Wholesome grains",
  },
  Flowers: {
    icon: Flower2,
    tile: "from-pink-100 to-fuchsia-100 text-pink-600",
    tagline: "Fresh-cut blooms",
  },
  Herbs: {
    icon: Leaf,
    tile: "from-green-100 to-teal-50 text-green-700",
    tagline: "Fragrant kitchen herbs",
  },
  Nuts: {
    icon: Nut,
    tile: "from-stone-100 to-amber-100 text-stone-700",
    tagline: "Crunchy dry nuts",
  },
  "Sugar Crops": {
    icon: Candy,
    tile: "from-fuchsia-100 to-purple-100 text-fuchsia-700",
    tagline: "Sugarcane & natural sweets",
  },
  "Other Crops": {
    icon: Package,
    tile: "from-sky-100 to-indigo-100 text-indigo-600",
    tagline: "More farm harvests",
  },
};

const PREVIEW_COUNT = 6;

type DisplayCategory = {
  key: string;
  name: string;
};

function categoryOrder(name: string): number {
  const index = (CROP_CATEGORIES as readonly string[]).indexOf(name);
  return index === -1 ? CROP_CATEGORIES.length : index;
}

export default function CategorySection() {
  const [retryCount, setRetryCount] = useState(0);
  const requestKey = `home-categories|${retryCount}`;

  const [state, setState] = useState<{
    key: string;
    crops: CropItem[];
    error: string;
  }>({ key: "", crops: [], error: "" });

  const [expanded, setExpanded] = useState(false);

  const loading = state.key !== requestKey;

  useEffect(() => {
    const controller = new AbortController();

    apiFetch("/api/crops", { auth: false, signal: controller.signal })
      .then((data: CropItem[]) => {
        if (!controller.signal.aborted) {
          setState({
            key: requestKey,
            crops: Array.isArray(data) ? data : [],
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
          crops: [],
          error: "Failed to load categories.",
        });
      });

    return () => controller.abort();
  }, [requestKey]);

  // The crops collection holds the 12 fixed categories. Deactivated ones are
  // hidden; on a network error we still show the fixed list so browsing works.
  const categories: DisplayCategory[] = useMemo(() => {
    if (loading) {
      return [];
    }

    if (state.error) {
      return CROP_CATEGORIES.map((name) => ({ key: name, name }));
    }

    return state.crops
      .filter((crop) => crop.isActive !== false)
      .filter((crop) => categoryOrder(crop.name) < CROP_CATEGORIES.length)
      .sort((a, b) => categoryOrder(a.name) - categoryOrder(b.name))
      .map((crop) => ({ key: crop._id, name: crop.name }));
  }, [loading, state.error, state.crops]);

  const canToggle = categories.length > PREVIEW_COUNT;
  const visibleCategories =
    expanded || !canToggle ? categories : categories.slice(0, PREVIEW_COUNT);
  const hiddenCount = categories.length - PREVIEW_COUNT;

  return (
    <section className="relative overflow-hidden bg-ghost px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 h-64 w-64 rounded-full bg-pear/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-navy/10 bg-white/80 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-navy/70">
              <LayoutGrid className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              Browse Categories
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-navy lg:text-4xl">
              Shop by Crop Category
            </h2>
            <p className="mt-3 max-w-xl text-base text-navy/70 sm:text-lg">
              Pick a category to explore its live harvest batches — from fresh
              vegetables and seasonal fruits to rice, spices and more.
            </p>
          </div>

          {canToggle && !loading && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              className="inline-flex items-center gap-2 rounded-full border border-navy/20 bg-white px-5 py-2.5 text-sm font-semibold text-navy shadow-sm transition-colors hover:border-pear hover:bg-pear"
            >
              {expanded ? (
                <>
                  Show less
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                </>
              ) : (
                <>
                  Show all {categories.length}
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          )}
        </div>

        <div className="mt-10">
          {loading ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {Array.from({ length: PREVIEW_COUNT }, (_, index) => (
                <div
                  key={index}
                  className="h-40 animate-pulse rounded-2xl border border-navy/5 bg-white/70"
                />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <div className="rounded-2xl border border-navy/10 bg-white px-6 py-12 text-center">
              <p className="text-base font-medium text-navy/75">
                No crop categories are available right now.
              </p>
              <button
                type="button"
                onClick={() => setRetryCount((count) => count + 1)}
                className="mt-4 inline-flex items-center justify-center rounded-full bg-navy px-5 py-2.5 text-sm font-semibold text-ghost transition-colors hover:bg-navy/90"
              >
                Retry
              </button>
            </div>
          ) : (
            <>
              <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                <AnimatePresence initial={false} mode="popLayout">
                  {visibleCategories.map((category, index) => {
                    const isKnownCategory = (
                      CROP_CATEGORIES as readonly string[]
                    ).includes(category.name);
                    const theme = isKnownCategory
                      ? CATEGORY_THEMES[category.name as CropCategory]
                      : CATEGORY_THEMES["Other Crops"];
                    const Icon = theme.icon;

                    return (
                      <motion.li
                        key={category.key}
                        layout
                        initial={{ opacity: 0, y: 14, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.96 }}
                        transition={{
                          duration: 0.28,
                          delay: expanded ? 0 : Math.min(index, PREVIEW_COUNT) * 0.04,
                        }}
                        whileHover={{ y: -5 }}
                        className="h-full"
                      >
                        <Link
                          href={`/batches?category=${encodeURIComponent(category.name)}`}
                          className="group relative flex h-full flex-col items-center gap-3 rounded-2xl border border-navy/10 bg-white p-4 text-center shadow-sm transition-all duration-300 hover:border-pear hover:shadow-xl hover:shadow-navy/10 sm:p-5"
                        >
                          <span className="absolute right-3 top-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-navy/5 text-navy opacity-0 transition-all duration-300 group-hover:bg-pear group-hover:opacity-100">
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>

                          <span
                            className={`mt-1 inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${theme.tile} ring-1 ring-inset ring-white/60 transition-transform duration-300 group-hover:scale-110`}
                          >
                            <Icon className="h-7 w-7" aria-hidden="true" />
                          </span>

                          <span className="flex flex-col gap-1">
                            <span className="text-sm font-bold leading-tight text-navy">
                              {category.name}
                            </span>
                            <span className="text-[11px] font-medium leading-snug text-navy/55">
                              {theme.tagline}
                            </span>
                          </span>

                          <span
                            aria-hidden="true"
                            className="mt-auto h-1 w-8 rounded-full bg-pear opacity-0 transition-all duration-300 group-hover:w-12 group-hover:opacity-100"
                          />
                        </Link>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </ul>

              {canToggle && (
                <div className="mt-7 flex items-center justify-center gap-3">
                  <span className="text-xs font-medium text-navy/55">
                    {expanded
                      ? `Showing all ${categories.length} categories`
                      : `Showing ${PREVIEW_COUNT} of ${categories.length} categories`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setExpanded((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-navy px-4 py-1.5 text-xs font-semibold text-ghost transition-colors hover:bg-navy/90"
                  >
                    {expanded ? (
                      <>
                        Show less
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </>
                    ) : (
                      <>
                        View {hiddenCount} more
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
