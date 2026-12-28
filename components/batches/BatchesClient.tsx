"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import {
  BANGLADESH_DISTRICTS,
  BATCHES_PER_PAGE,
  BATCH_SORT_OPTIONS,
  CROP_CATEGORIES,
  DEFAULT_BATCH_SORT,
  type BatchListItem,
  type BatchListResponse,
  type BatchSortValue,
} from "@/lib/batches";
import BatchCard, { BatchCardSkeleton } from "@/components/batches/BatchCard";

const controlClass =
  "w-full rounded-xl border border-navy/20 bg-white px-3.5 py-2.5 text-sm text-navy outline-none transition placeholder:text-navy/45 focus:border-navy focus:ring-2 focus:ring-pear";

const validSortValues = new Set<string>(
  BATCH_SORT_OPTIONS.map((option) => option.value),
);

function parsePage(raw: string | null): number {
  if (!raw) {
    return 1;
  }
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

function parseSort(raw: string | null): BatchSortValue {
  if (raw && validSortValues.has(raw)) {
    return raw as BatchSortValue;
  }
  return DEFAULT_BATCH_SORT;
}

function buildPageNumbers(current: number, totalPages: number): (number | "...")[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages: (number | "...")[] = [1];

  if (current > 3) {
    pages.push("...");
  }

  const start = Math.max(2, current - 1);
  const end = Math.min(totalPages - 1, current + 1);

  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }

  if (current < totalPages - 2) {
    pages.push("...");
  }

  pages.push(totalPages);
  return pages;
}

export function BatchesGridSkeleton() {
  return (
    <div
      className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
      aria-label="Loading harvest batches"
    >
      {Array.from({ length: BATCHES_PER_PAGE }, (_, index) => (
        <BatchCardSkeleton key={index} />
      ))}
    </div>
  );
}

export default function BatchesClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const search = searchParams.get("search") ?? "";
  const category = searchParams.get("category") ?? "";
  const district = searchParams.get("district") ?? "";
  const sort = parseSort(searchParams.get("sort"));
  const urlPage = parsePage(searchParams.get("page"));

  const [searchInput, setSearchInput] = useState(search);
  const [prevSearch, setPrevSearch] = useState(search);
  const [retryCount, setRetryCount] = useState(0);

  if (prevSearch !== search) {
    setPrevSearch(search);
    setSearchInput(search);
  }

  const apiQuery = useMemo(() => {
    const apiParams = new URLSearchParams();
    if (search) {
      apiParams.set("search", search);
    }
    if (category) {
      apiParams.set("category", category);
    }
    if (district) {
      apiParams.set("district", district);
    }
    apiParams.set("sort", sort);
    apiParams.set("page", String(urlPage));
    apiParams.set("limit", String(BATCHES_PER_PAGE));
    return apiParams.toString();
  }, [category, district, search, sort, urlPage]);

  const requestKey = `${apiQuery}|${retryCount}`;

  const [result, setResult] = useState<{
    key: string;
    batches: BatchListItem[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    error: string;
  }>({
    key: "",
    batches: [],
    total: 0,
    page: urlPage,
    limit: BATCHES_PER_PAGE,
    totalPages: 0,
    error: "",
  });

  const loading = result.key !== requestKey;
  const batches = result.batches;
  const total = result.total;
  const page = result.page;
  const limit = result.limit;
  const totalPages = result.totalPages;
  const error = loading ? "" : result.error;

  const updateParams = useCallback(
    (updates: Record<string, string | number | null>) => {
      const next = new URLSearchParams(searchParams.toString());

      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === "" || (key === "page" && Number(value) <= 1)) {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      }

      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  useEffect(() => {
    const trimmedInput = searchInput.trim();
    if (trimmedInput === search) {
      return;
    }

    const timer = window.setTimeout(() => {
      updateParams({ search: trimmedInput, page: 1 });
    }, 350);

    return () => window.clearTimeout(timer);
  }, [search, searchInput, updateParams]);

  useEffect(() => {
    const controller = new AbortController();

    apiFetch(`/api/batches?${apiQuery}`, {
      auth: false,
      signal: controller.signal,
    })
      .then((data: BatchListResponse) => {
        if (
          !data ||
          typeof data !== "object" ||
          !Array.isArray(data.batches)
        ) {
          throw new Error("Unexpected response from server.");
        }

        if (controller.signal.aborted) {
          return;
        }

        setResult({
          key: requestKey,
          batches: data.batches,
          total: typeof data.total === "number" ? data.total : data.batches.length,
          page: typeof data.page === "number" ? data.page : urlPage,
          limit: typeof data.limit === "number" ? data.limit : BATCHES_PER_PAGE,
          totalPages:
            typeof data.totalPages === "number" ? data.totalPages : 0,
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

        setResult({
          key: requestKey,
          batches: [],
          total: 0,
          page: urlPage,
          limit: BATCHES_PER_PAGE,
          totalPages: 0,
          error:
            err instanceof Error
              ? err.message
              : "Failed to load harvest batches.",
        });
      });

    return () => controller.abort();
  }, [apiQuery, requestKey, urlPage]);

  const hasActiveFilters = Boolean(
    search || category || district || sort !== DEFAULT_BATCH_SORT,
  );

  const pageNumbers = useMemo(
    () => buildPageNumbers(page, totalPages),
    [page, totalPages],
  );

  const startItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateParams({ search: searchInput.trim(), page: 1 });
  }

  function handleClearFilters() {
    setSearchInput("");
    router.replace(pathname, { scroll: false });
  }

  function goToPage(targetPage: number) {
    if (targetPage < 1 || targetPage > totalPages || targetPage === page) {
      return;
    }
    updateParams({ page: targetPage });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="mt-8">
      <div className="rounded-2xl border border-navy/10 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
          <form onSubmit={handleSearchSubmit} className="lg:col-span-4">
            <label htmlFor="batch-search" className="sr-only">
              Search by batch title or crop name
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-navy/45"
                aria-hidden="true"
              />
              <input
                id="batch-search"
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search title or crop name..."
                className={`${controlClass} pl-10`}
              />
            </div>
          </form>

          <div className="lg:col-span-3">
            <label htmlFor="batch-category" className="sr-only">
              Filter by category
            </label>
            <select
              id="batch-category"
              value={category}
              onChange={(event) =>
                updateParams({ category: event.target.value, page: 1 })
              }
              className={controlClass}
            >
              <option value="">All Categories</option>
              {CROP_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="batch-district" className="sr-only">
              Filter by district
            </label>
            <select
              id="batch-district"
              value={district}
              onChange={(event) =>
                updateParams({ district: event.target.value, page: 1 })
              }
              className={controlClass}
            >
              <option value="">All Districts</option>
              {BANGLADESH_DISTRICTS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3">
            <label htmlFor="batch-sort" className="sr-only">
              Sort batches
            </label>
            <select
              id="batch-sort"
              value={sort}
              onChange={(event) =>
                updateParams({ sort: event.target.value, page: 1 })
              }
              className={controlClass}
            >
              {BATCH_SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {(hasActiveFilters || (!loading && !error && total > 0)) && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-navy/10 pt-3 text-sm text-navy/70">
            <p>
              {!loading && !error && total > 0
                ? `Showing ${startItem}–${endItem} of ${total} ${total === 1 ? "batch" : "batches"}`
                : "Filtered results"}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-1.5 rounded-full border border-navy/20 px-3 py-1 text-xs font-semibold text-navy transition-colors hover:bg-navy/5"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Clear Filters
              </button>
            )}
          </div>
        )}
      </div>

      <div className="mt-8">
        {loading ? (
          <BatchesGridSkeleton />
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
          <div className="rounded-2xl border border-navy/10 bg-white px-6 py-16 text-center">
            <p className="text-base font-medium text-navy/80">
              No harvests are open right now. Check back soon.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-full bg-navy px-6 py-2.5 text-sm font-semibold text-ghost transition-colors hover:bg-navy/90"
              >
                Back to Home
              </Link>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex items-center justify-center rounded-full border border-navy/20 px-6 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-navy/5"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {batches.map((batch) => (
                <BatchCard key={batch._id} batch={batch} />
              ))}
            </div>

            {totalPages > 1 && (
              <nav
                aria-label="Pagination"
                className="mt-10 flex flex-wrap items-center justify-center gap-2"
              >
                <button
                  type="button"
                  onClick={() => goToPage(page - 1)}
                  disabled={page <= 1}
                  className="inline-flex items-center gap-1 rounded-full border border-navy/20 bg-white px-4 py-2 text-sm font-semibold text-navy transition-colors hover:bg-navy/5 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Previous
                </button>

                <div className="flex flex-wrap items-center justify-center gap-1">
                  {pageNumbers.map((item, index) =>
                    item === "..." ? (
                      <span
                        key={`ellipsis-${index}`}
                        className="px-2 text-sm text-navy/50"
                      >
                        ...
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        onClick={() => goToPage(item)}
                        aria-current={item === page ? "page" : undefined}
                        className={`inline-flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm font-semibold transition-colors ${
                          item === page
                            ? "bg-navy text-ghost"
                            : "border border-navy/15 bg-white text-navy hover:bg-navy/5"
                        }`}
                      >
                        {item}
                      </button>
                    ),
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => goToPage(page + 1)}
                  disabled={page >= totalPages}
                  className="inline-flex items-center gap-1 rounded-full border border-navy/20 bg-white px-4 py-2 text-sm font-semibold text-navy transition-colors hover:bg-navy/5 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Next
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  );
}
