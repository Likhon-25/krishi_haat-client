"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "@/lib/auth-client";

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {},
  );
  const [authError, setAuthError] = useState("");
  const [googleNotice, setGoogleNotice] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: { email?: string; password?: string } = {};

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!password.trim()) {
      nextErrors.password = "Password is required.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setAuthError("");
    setGoogleNotice(false);

    const { error } = await signIn.email({
      email: email.trim(),
      password,
    });

    if (error) {
      setAuthError(error.message || "Something went wrong. Please try again.");
      return;
    }

    router.push(searchParams.get("callbackUrl") || "/dashboard");
  }

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-ghost px-4 py-12 sm:px-6 sm:py-16">
      <div className="w-full max-w-md rounded-3xl border border-navy/10 bg-white p-6 shadow-xl shadow-navy/5 sm:p-8">
        <h1 className="text-3xl font-bold tracking-tight text-navy">
          Welcome back
        </h1>
        <p className="mt-2 text-sm text-navy/65">
          Log in to continue to your dashboard.
        </p>

        <form noValidate onSubmit={handleSubmit} className="mt-8 space-y-5">
          {authError && (
            <p role="alert" className="text-sm text-red-600">
              {authError}
            </p>
          )}

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-semibold text-navy"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "email-error" : undefined}
              className={`mt-2 w-full rounded-xl border bg-ghost px-4 py-3 text-sm text-navy outline-none transition placeholder:text-navy/40 focus:border-navy focus:ring-2 focus:ring-pear/60 ${
                errors.email ? "border-red-500" : "border-navy/15"
              }`}
            />
            {errors.email && (
              <p id="email-error" className="mt-1.5 text-sm text-red-600">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-semibold text-navy"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "password-error" : undefined}
              className={`mt-2 w-full rounded-xl border bg-ghost px-4 py-3 text-sm text-navy outline-none transition placeholder:text-navy/40 focus:border-navy focus:ring-2 focus:ring-pear/60 ${
                errors.password ? "border-red-500" : "border-navy/15"
              }`}
            />
            {errors.password && (
              <p id="password-error" className="mt-1.5 text-sm text-red-600">
                {errors.password}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-navy px-6 py-3 text-sm font-semibold text-ghost transition-colors hover:bg-navy/90"
          >
            Log In
          </button>

          <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-wider text-navy/40">
            <span className="h-px flex-1 bg-navy/10" />
            or
            <span className="h-px flex-1 bg-navy/10" />
          </div>

          <button
            type="button"
            onClick={() => {
              setGoogleNotice(true);
              setAuthError("");
            }}
            className="flex w-full items-center justify-center gap-3 rounded-full border border-navy/20 bg-white px-6 py-3 text-sm font-semibold text-navy transition-colors hover:bg-ghost"
          >
            <span
              aria-hidden="true"
              className="flex h-6 w-6 items-center justify-center rounded-full border border-navy/15 text-xs font-bold text-navy"
            >
              G
            </span>
            Continue with Google
          </button>

          {googleNotice && (
            <p
              role="status"
              className="rounded-xl border border-pear bg-pear/25 px-4 py-2.5 text-center text-sm font-medium text-navy"
            >
              Google login coming soon
            </p>
          )}

          <p className="text-center text-sm text-navy/65">
            New here?{" "}
            <Link
              href="/register"
              className="font-semibold text-navy underline-offset-4 transition-colors hover:underline hover:decoration-pear hover:decoration-2"
            >
              Create an account
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}
