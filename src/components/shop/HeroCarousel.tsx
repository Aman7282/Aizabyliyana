"use client";

import { productSlug } from "@/lib/product-seo";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const SLIDES = [
  {
    eyebrow: "Signature Pure Silk",
    title: "Jahan Ara",
    subtitle: "Hand-embellished pastel pure sheesha silk with pearl detailing and fine silk thread embroidery.",
    href: "/products/" + productSlug("jahan-ara"),
    cta: "Explore Jahan Ara",
    image: "/images/hero-jahan-ara.webp",
  },
  {
    eyebrow: "Festive Edit",
    title: "Feroza",
    subtitle: "Emerald green pure sheesha silk with delicate pulse work, tailored to your measurements.",
    href: "/products/" + productSlug("feroza"),
    cta: "Explore Feroza",
    image: "/images/hero-feroza.webp",
  },
  {
    eyebrow: "Timeless Classics",
    title: "Aabroo",
    subtitle: "Classic black pure silk elegance with bespoke tailoring to your exact measurements.",
    href: "/products/" + productSlug("aabroo"),
    cta: "Explore Aabroo",
    image: "/images/hero-aabroo.webp",
  },
];

export function HeroCarousel() {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % SLIDES.length), 6500);
    return () => clearInterval(t);
  }, [paused]);

  const s = SLIDES[idx];

  return (
    <section className="relative overflow-hidden bg-[#161110] text-white" aria-label="Featured collections">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(109,1,4,0.45),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(176,141,87,0.22),transparent_55%)]" />
      <div className="relative mx-auto grid min-h-[68vh] max-w-7xl items-center gap-10 px-4 py-10 md:grid-cols-12 md:px-8 md:py-14">
        <div className="md:col-span-6 space-y-6">
          <div key={s.title} className="hero-copy space-y-5">
          <p className="eyebrow">{s.eyebrow}</p>
          <h1 className="font-display text-5xl sm:text-6xl lg:text-8xl leading-[1.05] tracking-wide">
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
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs tracking-widest text-white/80">0{idx + 1} / 0{SLIDES.length}</span>
            {SLIDES.map((sl, i) => (
              <button
                key={sl.title}
                aria-pressed={idx === i}
                onClick={() => { setIdx(i); setPaused(true); }}
                aria-label={`Show slide ${i + 1}: ${sl.title}`}
                className={`h-0.5 border-y-[11px] border-transparent bg-clip-content box-content rounded-full transition-all ${i === idx ? "w-10 bg-gold" : "w-4 bg-white/30 hover:bg-white/60"}`}
              />
            ))}
            <button type="button" onClick={() => setPaused(!paused)}
              className="ml-2 p-2 text-xs uppercase tracking-widest text-white/80 hover:text-white motion-reduce:hidden">
              {paused ? "Play" : "Pause"}
            </button>
          </div>
        </div>
        <div className="md:col-span-6 flex justify-center">
          <div className="relative aspect-[4/5] w-full max-w-md overflow-hidden rounded-t-full border border-gold/30 bg-sand shadow-2xl">
            <Image
              key={s.image}
              src={s.image}
              alt={`${s.title} — Aiza by Liyaana`}
              fill
              priority
              sizes="(min-width:768px) 448px, 95vw"
              className="hero-portrait object-cover object-top"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
