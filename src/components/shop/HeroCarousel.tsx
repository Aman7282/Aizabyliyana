"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const SLIDES = [
  {
    eyebrow: "Signature Pure Silk",
    title: "Jahan Ara",
    subtitle: "Hand-embellished pastel pure sheesha silk with pearl detailing and fine silk thread embroidery.",
    href: "/products/jahan-ara",
    cta: "Explore Jahan Ara",
    image: "/images/hero-jahan-ara.webp",
  },
  {
    eyebrow: "Festive Edit",
    title: "Feroza",
    subtitle: "Emerald green pure sheesha silk with delicate pulse work, ready to wear or custom stitched.",
    href: "/products/feroza",
    cta: "Explore Feroza",
    image: "/images/hero-feroza.webp",
  },
  {
    eyebrow: "Timeless Classics",
    title: "Aabroo",
    subtitle: "Classic black pure silk elegance with bespoke tailoring to your exact measurements.",
    href: "/products/aabroo",
    cta: "Explore Aabroo",
    image: "/images/hero-aabroo.webp",
  },
];

export function HeroCarousel() {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % SLIDES.length), 6500);
    return () => clearInterval(t);
  }, []);

  const s = SLIDES[idx];

  return (
    <section className="relative overflow-hidden bg-[#161110] text-white" aria-label="Featured collections">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(109,1,4,0.45),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(176,141,87,0.22),transparent_55%)]" />
      <div className="relative mx-auto grid min-h-[72vh] max-w-7xl items-center gap-10 px-4 py-16 md:grid-cols-12 md:px-8 md:py-24">
        <div className="md:col-span-7 space-y-6">
          <p className="eyebrow">{s.eyebrow}</p>
          <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl leading-[1.05] tracking-wide">
            {s.title}
          </h1>
          <p className="max-w-lg text-base text-white/75 leading-relaxed">{s.subtitle}</p>
          <div className="flex flex-wrap gap-4 pt-2">
            <Link href={s.href} className="btn btn-light rounded-full">
              {s.cta}
            </Link>
            <Link
              href="/shop"
              className="btn rounded-full border border-white/40 text-white hover:bg-white hover:text-ink"
            >
              Shop All
            </Link>
          </div>
          <div className="flex items-center gap-3 pt-6">
            {SLIDES.map((sl, i) => (
              <button
                key={sl.title}
                onClick={() => setIdx(i)}
                aria-label={`Show slide ${i + 1}: ${sl.title}`}
                className={`h-1.5 rounded-full transition-all ${i === idx ? "w-10 bg-gold" : "w-4 bg-white/30 hover:bg-white/60"}`}
              />
            ))}
          </div>
        </div>
        <div className="md:col-span-5 flex justify-center">
          <div className="relative aspect-[3/4] w-full max-w-sm overflow-hidden rounded-lg border border-gold/30 bg-sand shadow-2xl">
            <Image
              src={s.image}
              alt={`${s.title} — Aiza by Liyaana`}
              fill
              priority
              sizes="(min-width:768px) 384px, 90vw"
              className="object-cover object-top"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
