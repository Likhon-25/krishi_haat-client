"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, X, XCircle } from "lucide-react";
import { subscribeToasts, type ToastPayload } from "@/lib/toast";

export default function Toaster() {
  const [toasts, setToasts] = useState<ToastPayload[]>([]);

  useEffect(() => {
    return subscribeToasts((incoming) => {
      setToasts((prev) => [...prev.slice(-3), incoming]);

      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== incoming.id));
      }, 4000);
    });
  }, []);

  if (toasts.length === 0) {
    return null;
  }

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-4 z-[100] flex w-full max-w-sm flex-col gap-2.5 sm:right-6 sm:bottom-6"
    >
      {toasts.map((item) => {
        const isSuccess = item.type === "success";
        return (
          <div
            key={item.id}
            role={isSuccess ? "status" : "alert"}
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm font-medium shadow-xl shadow-navy/15 ${
              isSuccess
                ? "border-pear bg-navy text-ghost"
                : "border-red-300 bg-red-50 text-red-800"
            }`}
          >
            {isSuccess ? (
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-pear"
                aria-hidden="true"
              />
            ) : (
              <XCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-red-600"
                aria-hidden="true"
              />
            )}
            <p className="flex-1 leading-snug">{item.message}</p>
            <button
              type="button"
              onClick={() =>
                setToasts((prev) => prev.filter((t) => t.id !== item.id))
              }
              aria-label="Dismiss notification"
              className={`shrink-0 rounded-full p-0.5 transition-colors ${
                isSuccess ? "hover:bg-ghost/10" : "hover:bg-red-100"
              }`}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
