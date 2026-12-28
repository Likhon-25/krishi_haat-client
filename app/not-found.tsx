import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center bg-ghost px-4 py-16 sm:px-6 lg:py-24">
      <div className="mx-auto max-w-lg text-center">
        <div
          className="mx-auto w-full max-w-[260px]"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 260 180"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-auto w-full"
          >
            <circle cx="195" cy="46" r="24" fill="#D4F800" />
            <path
              d="M16 146C52 114 96 108 138 124C174 138 208 122 244 134V164H16V146Z"
              fill="#092742"
              fillOpacity="0.08"
            />
            <path
              d="M16 154C64 132 112 130 162 146C192 156 220 148 244 152V168H16V154Z"
              fill="#092742"
            />
            <rect
              x="82"
              y="74"
              width="76"
              height="66"
              rx="10"
              fill="#FEFFFA"
              stroke="#092742"
              strokeWidth="4"
            />
            <path
              d="M72 80L120 42L168 80"
              stroke="#092742"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect
              x="108"
              y="104"
              width="24"
              height="36"
              rx="4"
              fill="#D4F800"
              stroke="#092742"
              strokeWidth="3"
            />
            <path
              d="M46 138V114M46 124C46 116 36 110 30 112C30 120 38 126 46 124ZM46 120C46 112 56 106 62 108C62 116 54 122 46 120Z"
              stroke="#092742"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M214 138V116M214 126C214 118 204 112 198 114C198 122 206 128 214 126ZM214 122C214 114 224 108 230 110C230 118 222 124 214 122Z"
              stroke="#092742"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <span className="mt-4 inline-flex rounded-full bg-pear px-3.5 py-1 text-xs font-bold tracking-wider text-navy uppercase">
          404 Error
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
          This field is empty
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-navy/70 sm:text-base">
          We could not find the page you were looking for. It may have been
          harvested, moved, or the link might be incorrect.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-pear px-6 py-3 text-sm font-semibold text-navy transition-colors hover:bg-pear/85 sm:w-auto"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </Link>
          <Link
            href="/batches"
            className="inline-flex w-full items-center justify-center rounded-full border border-navy/20 px-6 py-3 text-sm font-semibold text-navy transition-colors hover:bg-navy/5 sm:w-auto"
          >
            Browse Harvest Batches
          </Link>
        </div>
      </div>
    </main>
  );
}
