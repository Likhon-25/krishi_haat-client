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
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-navy">
      <AnimatePresence>
        <motion.div
          key={current.caption}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="absolute inset-0"
        >
          <Image
            src={current.src}
            alt={current.alt}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        </motion.div>
      </AnimatePresence>

      <div className="absolute bottom-4 left-4 z-10 rounded-full bg-navy px-4 py-1.5 text-sm font-medium text-ghost">
        {current.caption}
      </div>
    </div>
  );
}
