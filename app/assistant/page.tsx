import type { Metadata } from "next";
import AssistantClient from "@/components/ai/AssistantClient";

export const metadata: Metadata = {
  title: "AI Harvest Assistant | KrishiHaat",
  description:
    "Ask the KrishiHaat AI Assistant to find open harvest batches, prices, and districts.",
};

export default function AssistantPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 lg:py-16">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-navy sm:text-4xl">
          AI Harvest Assistant
        </h1>
        <p className="mt-3 text-base text-navy/70 sm:text-lg">
          Ask about available harvests, prices, districts, or pre-ordering
          — answered using live batches from KrishiHaat farms.
        </p>
      </div>

      <AssistantClient />
    </main>
  );
}
