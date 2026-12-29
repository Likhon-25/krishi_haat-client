"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { signUp } from "@/lib/auth-client";
import { toast } from "@/lib/toast";

const districts = [
  "Bagerhat",
  "Bandarban",
  "Barguna",
  "Barishal",
  "Bhola",
  "Bogura",
  "Brahmanbaria",
  "Chandpur",
  "Chapainawabganj",
  "Chattogram",
  "Chuadanga",
  "Cox's Bazar",
  "Cumilla",
  "Dhaka",
  "Dinajpur",
  "Faridpur",
  "Feni",
  "Gaibandha",
  "Gazipur",
  "Gopalganj",
  "Habiganj",
  "Jamalpur",
  "Jashore",
  "Jhalokathi",
  "Jhenaidah",
  "Joypurhat",
  "Khagrachhari",
  "Khulna",
  "Kishoreganj",
  "Kurigram",
  "Kushtia",
  "Lakshmipur",
  "Lalmonirhat",
  "Madaripur",
  "Magura",
  "Manikganj",
  "Meherpur",
  "Moulvibazar",
  "Munshiganj",
  "Mymensingh",
  "Naogaon",
  "Narail",
  "Narayanganj",
  "Narsingdi",
  "Natore",
  "Netrokona",
  "Nilphamari",
  "Noakhali",
  "Pabna",
  "Panchagarh",
  "Patuakhali",
  "Pirojpur",
  "Rajbari",
  "Rajshahi",
  "Rangamati",
  "Rangpur",
  "Satkhira",
  "Shariatpur",
  "Sherpur",
  "Sirajganj",
  "Sunamganj",
  "Sylhet",
  "Tangail",
  "Thakurgaon",
];

type Errors = {
  fullName?: string;
  email?: string;
  password?: string;
  phone?: string;
  district?: string;
  accountType?: string;
  farmName?: string;
};

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RegisterForm />
    </Suspense>
  );
}

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
    district: "",
    accountType: "",
    farmName: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: Errors = {};

    if (!form.fullName.trim()) {
      nextErrors.fullName = "Full name is required.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (form.password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    } else if (!/[A-Z]/.test(form.password)) {
      nextErrors.password =
        "Password must include at least one uppercase letter.";
    } else if (!/[a-z]/.test(form.password)) {
      nextErrors.password =
        "Password must include at least one lowercase letter.";
    }

    if (!form.phone.trim()) {
      nextErrors.phone = "Phone number is required.";
    }

    if (!form.district) {
      nextErrors.district = "Please select your district.";
    }

    if (!form.accountType) {
      nextErrors.accountType = "Please select an account type.";
    }

    if (form.accountType === "operator" && !form.farmName.trim()) {
      nextErrors.farmName = "Farm or group name is required.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setSuccess(false);
      return;
    }

    setAuthError("");

    const extraFields = {
      phone: form.phone.trim(),
      district: form.district,
      address: "",
      role: form.accountType,
      ...(form.accountType === "operator"
        ? { farmName: form.farmName.trim() }
        : {}),
    };

    const { error } = await signUp.email({
      name: form.fullName.trim(),
      email: form.email.trim(),
      password: form.password,
      ...extraFields,
    });

    if (error) {
      const message = error.message || "Something went wrong. Please try again.";
      setAuthError(message);
      toast.error(message);
      return;
    }

    setSuccess(true);
    toast.success("Account created successfully.");
    router.push(searchParams.get("callbackUrl") || "/dashboard");
  }

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-ghost px-4 py-12 sm:px-6 sm:py-16">
      <div className="w-full max-w-2xl rounded-3xl border border-navy/10 bg-white p-6 shadow-xl shadow-navy/5 sm:p-8">
        <h1 className="text-3xl font-bold tracking-tight text-navy">
          Create your account
        </h1>
        <p className="mt-2 text-sm text-navy/65">
          Join as a buyer or a farmer group.
        </p>

        <form noValidate onSubmit={handleSubmit} className="mt-8 space-y-6">
          {success && (
            <div
              role="status"
              className="rounded-xl border border-pear bg-pear/25 px-4 py-3 text-sm font-medium text-navy"
            >
              Account created
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="fullName"
                className="block text-sm font-semibold text-navy"
              >
                Full Name
              </label>
              <input
                id="fullName"
                type="text"
                value={form.fullName}
                onChange={(event) =>
                  setForm({ ...form, fullName: event.target.value })
                }
                placeholder="Your full name"
                autoComplete="name"
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={errors.fullName ? "fullName-error" : undefined}
                className={`mt-2 w-full rounded-xl border bg-ghost px-4 py-3 text-sm text-navy outline-none transition placeholder:text-navy/40 focus:border-navy focus:ring-2 focus:ring-pear/60 ${
                  errors.fullName ? "border-red-500" : "border-navy/15"
                }`}
              />
              {errors.fullName && (
                <p id="fullName-error" className="mt-1.5 text-sm text-red-600">
                  {errors.fullName}
                </p>
              )}
            </div>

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
                value={form.email}
                onChange={(event) =>
                  setForm({ ...form, email: event.target.value })
                }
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
              <div className="relative mt-2">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={(event) =>
                    setForm({ ...form, password: event.target.value })
                  }
                  placeholder="Create a password"
                  autoComplete="new-password"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password ? "password-error" : "password-hint"
                  }
                  className={`w-full rounded-xl border bg-ghost py-3 pr-11 pl-4 text-sm text-navy outline-none transition placeholder:text-navy/40 focus:border-navy focus:ring-2 focus:ring-pear/60 ${
                    errors.password ? "border-red-500" : "border-navy/15"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-navy/55 transition-colors hover:text-navy"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.password ? (
                <p id="password-error" className="mt-1.5 text-sm text-red-600">
                  {errors.password}
                </p>
              ) : (
                <p id="password-hint" className="mt-1.5 text-xs text-navy/50">
                  At least 6 characters with one uppercase and one lowercase
                  letter.
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="phone"
                className="block text-sm font-semibold text-navy"
              >
                Phone
              </label>
              <input
                id="phone"
                type="tel"
                value={form.phone}
                onChange={(event) =>
                  setForm({ ...form, phone: event.target.value })
                }
                placeholder="+880 1XXX-XXXXXX"
                autoComplete="tel"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? "phone-error" : undefined}
                className={`mt-2 w-full rounded-xl border bg-ghost px-4 py-3 text-sm text-navy outline-none transition placeholder:text-navy/40 focus:border-navy focus:ring-2 focus:ring-pear/60 ${
                  errors.phone ? "border-red-500" : "border-navy/15"
                }`}
              />
              {errors.phone && (
                <p id="phone-error" className="mt-1.5 text-sm text-red-600">
                  {errors.phone}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="district"
                className="block text-sm font-semibold text-navy"
              >
                District
              </label>
              <select
                id="district"
                value={form.district}
                onChange={(event) =>
                  setForm({ ...form, district: event.target.value })
                }
                aria-invalid={Boolean(errors.district)}
                aria-describedby={errors.district ? "district-error" : undefined}
                className={`mt-2 w-full rounded-xl border bg-ghost px-4 py-3 text-sm text-navy outline-none transition focus:border-navy focus:ring-2 focus:ring-pear/60 ${
                  errors.district ? "border-red-500" : "border-navy/15"
                }`}
              >
                <option value="">Select district</option>
                {districts.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>
              {errors.district && (
                <p id="district-error" className="mt-1.5 text-sm text-red-600">
                  {errors.district}
                </p>
              )}
            </div>

            <fieldset className="sm:col-span-2">
              <legend className="text-sm font-semibold text-navy">
                Account Type
              </legend>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-navy/15 bg-ghost px-4 py-3 text-sm font-medium text-navy transition-colors hover:border-navy/40">
                  <input
                    type="radio"
                    name="accountType"
                    value="user"
                    checked={form.accountType === "user"}
                    onChange={(event) =>
                      setForm({ ...form, accountType: event.target.value })
                    }
                    className="h-4 w-4 accent-navy"
                  />
                  User (Buyer)
                </label>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-navy/15 bg-ghost px-4 py-3 text-sm font-medium text-navy transition-colors hover:border-navy/40">
                  <input
                    type="radio"
                    name="accountType"
                    value="operator"
                    checked={form.accountType === "operator"}
                    onChange={(event) =>
                      setForm({ ...form, accountType: event.target.value })
                    }
                    className="h-4 w-4 accent-navy"
                  />
                  Operator (Farmer group)
                </label>
              </div>
              {errors.accountType && (
                <p
                  id="accountType-error"
                  className="mt-1.5 text-sm text-red-600"
                >
                  {errors.accountType}
                </p>
              )}
            </fieldset>

            {form.accountType === "operator" && (
              <div className="sm:col-span-2">
                <label
                  htmlFor="farmName"
                  className="block text-sm font-semibold text-navy"
                >
                  Farm / Group Name
                </label>
                <input
                  id="farmName"
                  type="text"
                  value={form.farmName}
                  onChange={(event) =>
                    setForm({ ...form, farmName: event.target.value })
                  }
                  placeholder="e.g. Rajshahi Mango Growers"
                  autoComplete="organization"
                  aria-invalid={Boolean(errors.farmName)}
                  aria-describedby={
                    errors.farmName ? "farmName-error" : undefined
                  }
                  className={`mt-2 w-full rounded-xl border bg-ghost px-4 py-3 text-sm text-navy outline-none transition placeholder:text-navy/40 focus:border-navy focus:ring-2 focus:ring-pear/60 ${
                    errors.farmName ? "border-red-500" : "border-navy/15"
                  }`}
                />
                {errors.farmName && (
                  <p id="farmName-error" className="mt-1.5 text-sm text-red-600">
                    {errors.farmName}
                  </p>
                )}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-navy px-6 py-3 text-sm font-semibold text-ghost transition-colors hover:bg-navy/90"
          >
            Create Account
          </button>

          {authError && (
            <p role="alert" className="text-sm text-red-600">
              {authError}
            </p>
          )}

          <p className="text-center text-sm text-navy/65">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-navy underline-offset-4 transition-colors hover:underline hover:decoration-pear hover:decoration-2"
            >
              Log in
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}
