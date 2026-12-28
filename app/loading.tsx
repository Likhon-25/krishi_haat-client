import { Sprout } from "lucide-react";

export default function Loading() {
  return (
    <main className="flex flex-1 items-center justify-center bg-ghost px-4 py-20">
      <div className="flex flex-col items-center text-center">
        <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-pear/35">
          <span
            className="absolute inset-0 animate-spin rounded-full border-2 border-navy/15 border-t-navy"
            aria-hidden="true"
          />
          <Sprout className="h-6 w-6 text-navy" aria-hidden="true" />
        </div>
        <p className="mt-4 text-sm font-semibold text-navy">
          Loading KrishiHaat...
        </p>
        <p className="mt-1 text-xs text-navy/60">
          Fetching fresh harvest updates
        </p>
      </div>
    </main>
  );
}
