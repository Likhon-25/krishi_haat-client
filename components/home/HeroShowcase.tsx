"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";

const images = [
  "Dragon_Image.jpg",
  "Lichi_Image.jpg",
  "Mango_Image.jpg",
  "Orange_Image.jpg",
  "sugarcane_Image.jpg",
];

const slides = images.map((file) => {
  const caption = file.replace(/\.[^.]+$/, "").replace(/_image$/i, "");

  return {
    src: `/images/${file}`,
    caption,
    alt: `${caption} harvest`,
  };
});

export default function HeroShowcase() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, 4000);

    return () => clearInterval(timer);
  }, []);

  const current = slides[index];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.65, delay: 0.2 }}
      className="relative mx-auto w-full max-w-[560px] lg:mx-0"
    >
      <div className="absolute -inset-4 rotate-3 rounded-[2.5rem] border border-pear/20" />
      <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem] border border-ghost/20 bg-navy shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)]">
        <AnimatePresence>
          <motion.div
            key={current.caption}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
            className="absolute inset-0"
          >
            <Image
              src={current.src}
              alt={current.alt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>

        <div className="absolute inset-0 bg-gradient-to-t from-navy/70 via-transparent to-transparent" />
        <div className="absolute bottom-5 left-5 right-5 z-10 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-pear/90">
              This season
            </p>
            <p className="mt-1 text-xl font-bold text-ghost">{current.caption}</p>
          </div>
          <div className="flex gap-1.5 pb-1">
            {slides.map((slide, dotIndex) => (
              <button
                key={slide.caption}
                type="button"
                aria-label={`Show ${slide.caption}`}
                onClick={() => setIndex(dotIndex)}
                className={`h-1.5 rounded-full transition-all ${
                  dotIndex === index ? "w-7 bg-pear" : "w-1.5 bg-ghost/55"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
