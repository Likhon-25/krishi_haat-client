"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient, useSession } from "@/lib/auth-client";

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

type ProfileUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: string;
  phone?: string;
  district?: string;
  address?: string;
  farmName?: string;
};

export default function ProfilePage() {
  const router = useRouter();
  const { data: session, isPending, refetch } = useSession();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");
  const [farmName, setFarmName] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const user = session?.user as ProfileUser | undefined;

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (!user) return;

    setName(user.name ?? "");
    setPhone(user.phone ?? "");
    setDistrict(user.district ?? "");
    setAddress(user.address ?? "");
    setFarmName(user.farmName ?? "");
  }, [user]);

  if (isPending) {
    return (
      <main className="flex min-h-[75vh] items-center justify-center bg-ghost px-4">
        <p className="text-sm text-navy/60">Loading profile...</p>
      </main>
    );
  }

  if (!user) {
    return null;
  }

  const currentUser = user;
  const role = user.role ?? "user";
  const isOperator = role === "operator";
  const displayName = user.name ?? "";
  const roleLabel =
    role === "admin" ? "Admin" : role === "operator" ? "Operator" : "User";
  const roleClass =
    role === "admin"
      ? "bg-red-100 text-red-700"
      : role === "operator"
        ? "bg-pear text-navy"
        : "bg-navy/10 text-navy";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    const updates: Record<string, string> = {};

    if (name.trim() !== (currentUser.name ?? "")) {
      updates.name = name.trim();
    }
    if (phone.trim() !== (currentUser.phone ?? "")) {
      updates.phone = phone.trim();
    }
    if (district !== (currentUser.district ?? "")) {
      updates.district = district;
    }
    if (address.trim() !== (currentUser.address ?? "")) {
      updates.address = address.trim();
    }
    if (isOperator && farmName.trim() !== (currentUser.farmName ?? "")) {
      updates.farmName = farmName.trim();
    }

    if (Object.keys(updates).length === 0) {
      setMessage("No changes to save.");
      return;
    }

    const { error: updateError } = await authClient.updateUser(
      updates as Parameters<typeof authClient.updateUser>[0],
    );

    if (updateError) {
      setError(
        updateError.message || "Something went wrong. Please try again.",
      );
      return;
    }

    await refetch();
    setMessage("Profile updated successfully.");
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-navy/15 bg-ghost px-4 py-3 text-sm text-navy outline-none transition placeholder:text-navy/40 focus:border-navy focus:ring-2 focus:ring-pear/60";

  return (
    <main className="min-h-[75vh] bg-ghost px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-navy">
          My Profile
        </h1>

        <div className="mt-8 rounded-3xl border border-navy/10 bg-white p-6 shadow-xl shadow-navy/5 sm:p-8">
          <div className="flex items-center gap-4">
            {user.image ? (
              <img
                src={user.image}
                alt={displayName}
                className="h-16 w-16 shrink-0 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-pear text-xl font-bold text-navy">
                {initials}
              </div>
            )}

            <div className="min-w-0">
              <p className="truncate text-lg font-bold text-navy">
                {displayName}
              </p>
              <p className="truncate text-sm text-navy/65">{user.email}</p>
              <span
                className={`mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${roleClass}`}
              >
                {roleLabel}
              </span>
            </div>
          </div>

          <form noValidate onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-semibold text-navy"
                >
                  Name
                </label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Your full name"
                  autoComplete="name"
                  className={inputClass}
                />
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
                  value={user.email}
                  readOnly
                  className="mt-2 w-full cursor-not-allowed rounded-xl border border-navy/10 bg-navy/5 px-4 py-3 text-sm text-navy/60 outline-none"
                />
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
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="+880 1XXX-XXXXXX"
                  autoComplete="tel"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="district"
                  className="block text-sm font-semibold text-navy"
                >
                  District
                </label>
                <select
                  id="district"
                  value={district}
                  onChange={(event) => setDistrict(event.target.value)}
                  className={inputClass}
                >
                  <option value="">Select district</option>
                  {districts.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="address"
                  className="block text-sm font-semibold text-navy"
                >
                  Address
                </label>
                <input
                  id="address"
                  type="text"
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder="House, road, area"
                  autoComplete="street-address"
                  className={inputClass}
                />
              </div>

              {isOperator && (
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
                    value={farmName}
                    onChange={(event) => setFarmName(event.target.value)}
                    placeholder="e.g. Rajshahi Mango Growers"
                    autoComplete="organization"
                    className={inputClass}
                  />
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-navy px-6 py-3 text-sm font-semibold text-ghost transition-colors hover:bg-navy/90"
            >
              Save Changes
            </button>

            {error && (
              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>
            )}

            {message && (
              <p
                role="status"
                className="rounded-xl border border-pear bg-pear/25 px-4 py-3 text-sm font-medium text-navy"
              >
                {message}
              </p>
            )}
          </form>
        </div>

        <div className="mt-6">
          <Link
            href="/dashboard"
            className="inline-flex w-full items-center justify-center rounded-full bg-pear px-6 py-3 text-sm font-semibold text-navy transition-colors hover:bg-pear/90 sm:w-auto"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
