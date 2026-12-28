import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sprout,
  Store,
  Truck,
} from "lucide-react";

export const metadata: Metadata = {
  title: "About | KrishiHaat",
  description:
    "Learn about KrishiHaat, how our farm-to-home pre-order platform works, and what buyers, operators, and admins can do.",
};

const platformFeatures = [
  {
    title: "Farm-Direct Pre-Orders",
    description:
      "Verified farmer groups list upcoming harvests before they are picked, so buyers can reserve fresh produce in kg at fair prices.",
    icon: Sprout,
  },
  {
    title: "Secure Online Payments",
    description:
      "Pay the exact server-calculated total online when placing a pre-order, with automatic stock protection and clear payment tracking.",
    icon: CreditCard,
  },
  {
    title: "End-to-End Harvest Tracking",
    description:
      "Every batch moves transparently from Open to Dispatched to Delivered, and every order in that batch updates automatically.",
    icon: Truck,
  },
  {
    title: "AI Harvest Assistant",
    description:
      "Ask our Gemini-powered assistant about live open batches, prices, districts, storage tips, or simple recipes anytime.",
    icon: Sparkles,
  },
];

const roleCards = [
  {
    role: "Buyer (User)",
    subtitle: "For families and city buyers",
    icon: ShoppingBag,
    badgeClass: "bg-navy/10 text-navy",
    capabilities: [
      "Browse, search, filter, and sort open harvest batches across Bangladesh",
      "View full batch details, stock availability, harvest dates, and farm info",
      "Pre-order fresh produce in kg with live price and delivery breakdown",
      "Pay securely online and receive instant order confirmation",
      "Track order statuses (Confirmed, Dispatched, Delivered) and payment history",
      "Use the AI Harvest Assistant and get crop storage tips & recipes",
    ],
  },
  {
    role: "Operator (Farmer Group)",
    subtitle: "For cooperatives and agro-entrepreneurs",
    icon: Store,
    badgeClass: "bg-pear text-navy",
    capabilities: [
      "Register a farm group account and get verified by an Admin",
      "Create harvest batches with crop type, district, harvest date, kg, and price",
      "Generate batch descriptions and check pricing tips with AI helpers",
      "Edit open batches, monitor stock sold, and view buyer order lists",
      "Move batches through Open → Dispatched → Delivered so orders update together",
      "Cancel failed harvests when needed, marking paid orders as Refund Pending",
    ],
  },
  {
    role: "Admin",
    subtitle: "For platform management and oversight",
    icon: ShieldCheck,
    badgeClass: "bg-red-100 text-red-700",
    capabilities: [
      "Manage the master crop catalog with full create, edit, and delete controls",
      "Activate or deactivate crops (preventing deletion of crops in use)",
      "Verify or unverify farmer group operators before they publish batches",
      "Filter and review all users, roles, and verification statuses",
      "Monitor all harvest batches and payment transactions across the platform",
      "View platform analytics and revenue aggregated by crop category",
    ],
  },
];

export default function AboutPage() {
  return (
    <main className="flex-1 bg-ghost">
      <section className="w-full bg-navy px-4 py-16 text-ghost sm:px-6 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-6xl">
          <span className="inline-flex rounded-full bg-pear px-3.5 py-1 text-xs font-bold tracking-wider text-navy uppercase">
            About KrishiHaat
          </span>
          <h1 className="mt-5 max-w-3xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            Connecting Bangladesh&apos;s farmers directly with your kitchen.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-ghost/80 sm:text-lg">
            In traditional supply chains, seasonal mangoes, lychees, aromatic
            rice, honey, and river fish pass through multiple middlemen before
            reaching city buyers. Farmers earn less, and families pay more for
            produce they cannot trace. KrishiHaat replaces that gap with
            transparent harvest pre-orders straight from verified farmer groups.
          </p>
        </div>
      </section>

      <section className="w-full px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              What KrishiHaat Does
            </h2>
            <p className="mt-3 text-base text-navy/70">
              One platform built to make seasonal harvest buying fairer for
              growers and fresher for buyers.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {platformFeatures.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="flex h-full flex-col rounded-2xl border border-navy/10 bg-white p-6"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-pear text-navy">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-navy">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-navy/70">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="w-full border-y border-navy/10 bg-white px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              Who Can Do What
            </h2>
            <p className="mt-3 text-base text-navy/70">
              KrishiHaat is built around three clear roles, each with its own
              tools and dashboard.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {roleCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.role}
                  className="flex h-full flex-col rounded-3xl border border-navy/10 bg-ghost p-6 sm:p-7"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-navy text-ghost">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${card.badgeClass}`}
                    >
                      {card.role.split(" ")[0]}
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-bold text-navy">
                    {card.role}
                  </h3>
                  <p className="mt-1 text-sm text-navy/60">{card.subtitle}</p>

                  <ul className="mt-6 space-y-3 text-sm text-navy/80">
                    {card.capabilities.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-navy"
                          aria-hidden="true"
                        />
                        <span className="leading-snug">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="w-full px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="rounded-3xl bg-navy px-6 py-12 text-center text-ghost sm:px-10 sm:py-14">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Ready to explore this season&apos;s harvest?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-ghost/80 sm:text-base">
              Browse live open batches from verified farms, ask our AI Harvest
              Assistant, or register your farmer group today.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/batches"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-pear px-6 py-3 text-sm font-semibold text-navy transition-colors hover:bg-pear/85 sm:w-auto"
              >
                Browse Harvest Batches
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/register"
                className="inline-flex w-full items-center justify-center rounded-full border border-ghost px-6 py-3 text-sm font-semibold text-ghost transition-colors hover:bg-ghost hover:text-navy sm:w-auto"
              >
                Sell Your Harvest
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
