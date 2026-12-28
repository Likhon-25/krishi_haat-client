"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Leaf, ShieldCheck, Wheat } from "lucide-react";
import HeroShowcase from "./HeroShowcase";

export default function HeroSection() {
  return (
    <section className="relative w-full overflow-hidden bg-ghost px-3 py-4 sm:px-5 sm:py-6 lg:px-8 lg:py-8">
      <div className="relative mx-auto max-w-[1400px] overflow-hidden rounded-[2rem] border border-navy/10 bg-navy text-ghost shadow-[0_24px_70px_-35px_rgba(9,39,66,0.65)] sm:rounded-[2.5rem]">
        <div className="absolute inset-y-0 right-0 w-[46%] bg-[linear-gradient(135deg,transparent_0%,rgba(212,248,0,0.055)_100%)]" />
        <div className="absolute right-[-7rem] top-[-10rem] h-[26rem] w-[26rem] rounded-full border border-pear/10" />
        <div className="absolute right-[-3rem] top-[-6rem] h-[18rem] w-[18rem] rounded-full border border-pear/10" />

        <div className="relative grid min-h-[560px] items-center gap-10 px-6 py-10 sm:px-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12 lg:px-14 lg:py-12 xl:px-16">
          <div className="relative z-10 max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-ghost/15 bg-ghost/[0.07] px-4 py-2 text-sm font-medium text-ghost/90 backdrop-blur">
                <Leaf className="h-4 w-4 text-pear" />
                সরাসরি কৃষকের মাঠ থেকে আপনার ঘরে
              </div>

              <h1 className="max-w-[680px] text-[2.65rem] font-bold leading-[1.04] tracking-[-0.035em] text-ghost sm:text-6xl lg:text-[4.35rem]">
                Fresh harvest,
                <span className="mt-1 block text-pear">fairly grown.</span>
              </h1>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
            >
              <p className="mt-6 max-w-xl text-base leading-7 text-ghost/72 sm:text-lg">
                Verified farmer groups&apos; seasonal produce, pre-ordered
                before harvest at a fair and transparent price.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center"
            >
              <Link
                href="/batches"
                className="group inline-flex items-center justify-center gap-3 rounded-full bg-pear px-6 py-3.5 text-sm font-bold text-navy shadow-[0_10px_30px_-12px_rgba(212,248,0,0.55)] transition-transform hover:-translate-y-0.5 sm:text-base"
              >
                Explore harvests
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center justify-center rounded-full border border-ghost/25 px-6 py-3.5 text-sm font-semibold text-ghost transition-colors hover:border-ghost/50 hover:bg-ghost hover:text-navy sm:text-base"
              >
                Become a seller
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.45 }}
              className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-ghost/10 pt-5 text-sm text-ghost/72"
            >
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-pear" />
                Verified farmers
              </span>
              <span className="flex items-center gap-2">
                <Wheat className="h-4 w-4 text-pear" />
                Seasonal harvest
              </span>
            </motion.div>
          </div>

          <HeroShowcase />
        </div>
      </div>
    </section>
  );
}
