"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Loader2,
  Lock,
  Send,
  Sparkles,
  User as UserIcon,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { formatHarvestDate } from "@/lib/batches";

type RecommendedBatch = {
  id: string;
  title: string;
  cropName: string;
  district: string;
  harvestDate: string;
  availableKg: number;
  pricePerKg: number;
};

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  recommendations?: RecommendedBatch[];
};

const starterPrompts = [
  "Which harvests are open right now?",
  "I need fresh mango in Dhaka or Rajshahi",
  "What is the most affordable open batch?",
  "How do I pre-order and pay on KrishiHaat?",
];

export default function AssistantClient() {
  const { data: session, isPending: sessionPending } = useSession();
  const user = session?.user as { role?: string } | undefined;
  const canUseAssistant = user?.role === "user";

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hello! I am the KrishiHaat Harvest Assistant. Ask me about open harvest batches, prices per kg, districts, or how pre-ordering works.",
    },
  ]);
  const nextIdRef = useRef(1);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendQuestion(question: string) {
    const trimmed = question.trim();
    if (!trimmed || loading || !canUseAssistant) {
      return;
    }

    setError("");
    const userId = `user-${nextIdRef.current++}`;
    const userMessage: ChatMessage = {
      id: userId,
      role: "user",
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const data = (await apiFetch("/api/ai/assistant", {
        method: "POST",
        body: JSON.stringify({ message: trimmed }),
      })) as { reply?: string; recommendations?: RecommendedBatch[] };

      const assistantId = `assistant-${nextIdRef.current++}`;
      setMessages((prev) => [
        ...prev,
        {
          id: assistantId,
          role: "assistant",
          text:
            data?.reply ||
            "I could not generate an answer right now. Please try again.",
          recommendations: Array.isArray(data?.recommendations)
            ? data.recommendations
            : [],
        },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "AI assistant could not respond right now. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendQuestion(input);
  }

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <div className="rounded-3xl border border-navy/10 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-pear text-navy">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-bold text-navy">
                Quick Questions
              </h2>
              <p className="text-xs text-navy/60">
                Powered by live KrishiHaat batches
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2.5">
            {starterPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={loading || sessionPending || !canUseAssistant}
                onClick={() => void sendQuestion(prompt)}
                className="rounded-2xl border border-navy/15 bg-ghost px-4 py-3 text-left text-sm font-medium text-navy transition-colors hover:border-navy hover:bg-pear/25 disabled:cursor-not-allowed disabled:opacity-55"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="lg:col-span-8">
        <div className="flex h-[540px] flex-col overflow-hidden rounded-3xl border border-navy/10 bg-white shadow-sm">
          <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${
                  msg.role === "user" ? "flex-row-reverse" : ""
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                    msg.role === "user"
                      ? "bg-navy text-ghost"
                      : "bg-pear text-navy"
                  }`}
                >
                  {msg.role === "user" ? (
                    <UserIcon className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Bot className="h-4 w-4" aria-hidden="true" />
                  )}
                </span>

                <div
                  className={`max-w-[85%] space-y-3 ${
                    msg.role === "user" ? "items-end text-right" : ""
                  }`}
                >
                  <div
                    className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                      msg.role === "user"
                        ? "bg-navy text-ghost"
                        : "border border-navy/10 bg-ghost text-navy"
                    }`}
                  >
                    {msg.text}
                  </div>

                  {msg.role === "assistant" &&
                    msg.recommendations &&
                    msg.recommendations.length > 0 && (
                      <div className="grid gap-2 sm:grid-cols-2">
                        {msg.recommendations.map((batch) => (
                          <Link
                            key={batch.id}
                            href={`/batches/${batch.id}`}
                            className="group rounded-2xl border border-navy/15 bg-white p-3 text-left transition-colors hover:border-navy hover:bg-pear/15"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="line-clamp-1 text-xs font-bold text-navy">
                                {batch.title}
                              </p>
                              <ArrowRight
                                className="h-3.5 w-3.5 shrink-0 text-navy/50 transition-transform group-hover:translate-x-0.5"
                                aria-hidden="true"
                              />
                            </div>
                            <p className="mt-1 text-xs text-navy/65">
                              {batch.cropName} · {batch.district}
                            </p>
                            <p className="mt-1 text-xs font-semibold text-navy">
                              BDT {batch.pricePerKg.toLocaleString("en-US")}/kg ·{" "}
                              {batch.availableKg} kg left ·{" "}
                              {formatHarvestDate(batch.harvestDate)}
                            </p>
                          </Link>
                        ))}
                      </div>
                    )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pear text-navy">
                  <Bot className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="inline-flex items-center gap-2 rounded-2xl border border-navy/10 bg-ghost px-4 py-3 text-sm text-navy/70">
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                  Checking live harvest batches...
                </div>
              </div>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="mx-5 mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
            >
              {error}
            </div>
          )}

          {sessionPending ? (
            <div className="flex items-center gap-2 border-t border-navy/10 bg-ghost p-4">
              <div className="h-10 flex-1 animate-pulse rounded-full bg-navy/10" />
              <div className="h-10 w-24 animate-pulse rounded-full bg-navy/10" />
            </div>
          ) : canUseAssistant ? (
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-navy/10 bg-ghost p-4"
            >
              <label htmlFor="assistant-input" className="sr-only">
                Ask Harvest Assistant
              </label>
              <input
                id="assistant-input"
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask about mangoes, rice, prices, or districts..."
                disabled={loading}
                className="flex-1 rounded-full border border-navy/20 bg-white px-4 py-2.5 text-sm text-navy outline-none transition placeholder:text-navy/45 focus:border-navy focus:ring-2 focus:ring-pear disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="inline-flex items-center gap-2 rounded-full bg-pear px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-pear/85 disabled:cursor-not-allowed disabled:opacity-55"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                Send
              </button>
            </form>
          ) : user ? (
            <div className="flex flex-col gap-3 border-t border-navy/10 bg-ghost p-4 text-sm text-navy/70 sm:flex-row sm:items-center sm:justify-between">
              <span className="flex items-center gap-2.5">
                <Lock className="h-4 w-4 shrink-0 text-navy/60" aria-hidden="true" />
                <span>
                  The Harvest Assistant is available for buyer accounts only.
                  You are signed in as{" "}
                  <span className="font-semibold text-navy">
                    {user.role ?? "user"}
                  </span>
                  .
                </span>
              </span>
              <Link
                href="/dashboard"
                className="inline-flex shrink-0 items-center justify-center rounded-full border border-navy/20 bg-white px-4 py-2 text-sm font-semibold text-navy transition-colors hover:border-navy hover:bg-pear/25"
              >
                Go to Dashboard
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-3 border-t border-navy/10 bg-ghost p-4 sm:flex-row sm:items-center sm:justify-between">
              <span className="flex items-center gap-2.5 text-sm text-navy/70">
                <Lock className="h-4 w-4 shrink-0 text-navy/60" aria-hidden="true" />
                <span>Log in as a buyer to ask the Harvest Assistant.</span>
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <Link
                  href="/login?callbackUrl=/assistant"
                  className="inline-flex items-center justify-center rounded-full bg-pear px-5 py-2 text-sm font-semibold text-navy transition-colors hover:bg-pear/85"
                >
                  Log in
                </Link>
                <Link
                  href="/register?callbackUrl=/assistant"
                  className="inline-flex items-center justify-center rounded-full border border-navy/20 bg-white px-5 py-2 text-sm font-semibold text-navy transition-colors hover:border-navy hover:bg-pear/25"
                >
                  Register
                </Link>
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
