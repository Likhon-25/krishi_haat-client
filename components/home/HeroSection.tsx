"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import HeroShowcase from "./HeroShowcase";

export default function HeroSection() {
  return (
    <section className="w-full bg-navy px-4 py-20 text-ghost sm:px-6 sm:py-28 lg:py-36">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="text-left">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-lg font-medium text-ghost/80 sm:text-xl">
              সরাসরি কৃষকের মাঠ থেকে আপনার ঘরে
            </p>
            <h1 className="text-4xl font-bold leading-tight tracking-tight text-ghost sm:text-5xl lg:text-6xl">
              Pre-order This Season&apos;s Harvest,{" "}
              <span className="text-pear">Straight From the Farmer</span>
            </h1>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
          >
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-ghost/80 sm:text-lg">
              Buy fresh produce directly from verified farmer groups before it
              is picked, at a fair price.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-10 flex flex-col items-start justify-start gap-4 sm:flex-row"
          >
            <Link
              href="/batches"
              className="inline-flex w-full items-center justify-center rounded-full bg-pear px-6 py-3 text-sm font-semibold text-navy transition-colors hover:bg-pear/90 sm:w-auto sm:text-base"
            >
              Browse Harvests
            </Link>
            <Link
              href="/register"
              className="inline-flex w-full items-center justify-center rounded-full border border-ghost px-6 py-3 text-sm font-semibold text-ghost transition-colors hover:bg-ghost hover:text-navy sm:w-auto sm:text-base"
            >
              Sell Your Harvest
            </Link>
          </motion.div>
        </div>

        <HeroShowcase />
      </div>
    </section>
  );
}
