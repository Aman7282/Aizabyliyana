import { FaqList } from "@/components/shop/FaqList";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { HeroCarousel } from "@/components/shop/HeroCarousel";
import { NeedleIcon, ReturnIcon, ShieldIcon, TruckIcon } from "@/components/shop/Icons";
import { ProductCard } from "@/components/shop/ProductCard";
import { db } from "@/lib/db";
import { formatGBP } from "@/lib/money";
import { shippingConfig } from "@/lib/shipping";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: `${site.name} | Custom-Made Pakistani Dresses & Silk Suits UK`,
  description: "Shop custom-made Pakistani silk dresses and formal suits in the UK. Choose a design, share your measurements and personalise the fit with Aiza by Liyaana.",
  alternates: { canonical: "/" },
};

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [featured, categories] = await Promise.all([
    db.product.findMany({
      where: { isActive: true },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: 8,
      include: { images: { orderBy: { sortOrder: "asc" }, take: 2 }, category: { select: { name: true } } },
    }),
    db.category.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { _count: { select: { products: { where: { isActive: true } } } } },
    }),
  ]);

  return (
    <>
      <HeroCarousel />

      {/* Collections */}
      {categories.length > 0 && (
        <section className="bg-ivory py-20">
          <div className="mx-auto max-w-7xl px-4 md:px-8">
            <div className="text-center mb-12 space-y-2">
              <p className="eyebrow">Explore By Fabric</p>
              <h2 className="font-display text-4xl md:text-5xl">Our Collections</h2>
            </div>
            <div className="grid gap-8 md:grid-cols-2">
              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={`/collections/${c.slug}`}
                  className="group relative aspect-[4/3] overflow-hidden rounded-lg bg-[#1c1614] block"
                >
                  <Image
                    src={c.image || "/images/placeholder.svg"}
                    alt={c.name}
                    fill
                    sizes="(min-width:768px) 50vw, 100vw"
                    className="object-cover object-top opacity-80 transition duration-700 group-hover:scale-105 group-hover:opacity-65"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex flex-col justify-end p-8 text-white">
                    <p className="eyebrow">{c._count.products} Designs</p>
                    <h3 className="font-display text-4xl mt-1">{c.name}</h3>
                    {c.description && <p className="mt-2 max-w-md text-sm text-white/80 line-clamp-2">{c.description}</p>}
                    <span className="mt-4 text-xs uppercase tracking-[0.25em] underline underline-offset-4">
                      Shop {c.name} →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Trust strip */}
      <section className="border-b border-sand bg-ivory">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 md:grid-cols-4 md:px-8 text-center">
          {[
            { Icon: TruckIcon, title: "Free UK Delivery", sub: `Orders over ${formatGBP(shippingConfig.freeThresholdPence)}` },
            { Icon: NeedleIcon, title: "Bespoke Tailoring", sub: "Made to your measurements" },
            { Icon: ShieldIcon, title: "Secure Checkout", sub: "Stripe, PayPal, Bank & COD" },
            { Icon: ReturnIcon, title: "UK Consumer Rights", sub: "14-day standard returns" },
          ].map(({ Icon, title, sub }) => (
            <div key={title} className="flex flex-col items-center gap-2">
              <Icon className="h-6 w-6 text-maroon" />
              <p className="text-xs uppercase tracking-widest font-medium">{title}</p>
              <p className="text-xs text-muted">{sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Shop grid */}
      <section className="mx-auto max-w-7xl px-4 py-20 md:px-8">
        <div className="text-center mb-14 space-y-3">
          <p className="eyebrow">{site.motto}</p>
          <h2 className="font-display text-4xl md:text-5xl text-maroon">The Signature Edit</h2>
          <p className="text-muted max-w-xl mx-auto text-sm">
            Discover our hand-embellished pure silk and sheesha silk lines — made to your measurements.
          </p>
        </div>

        {featured.length === 0 ? (
          <p className="text-center text-muted py-12">New collections are being prepared. Please check back soon.</p>
        ) : (
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4 md:gap-8">
            {featured.map((p, i) => (
              <ProductCard key={p.id} product={p} priority={i < 4} />
            ))}
          </div>
        )}

        <div className="mt-14 text-center">
          <Link href="/shop" className="btn rounded-full bg-maroon text-white hover:bg-maroon-dark">
            View All Designs
          </Link>
        </div>
      </section>

      <section className="bg-maroon-dark text-white" aria-labelledby="bespoke-title">
        <div className="mx-auto grid max-w-7xl items-center md:grid-cols-2">
          <div className="relative min-h-64 self-stretch overflow-hidden md:min-h-96">
            <Image src="/images/hero-feroza.webp" alt="Hand embroidery on a Feroza silk suit" fill
              sizes="(min-width: 768px) 50vw, 100vw" className="object-cover object-[50%_40%]" />
          </div>
          <div className="px-6 py-12 md:p-16">
            <p className="eyebrow !text-[#efd4a5]">Bespoke tailoring</p>
            <h2 id="bespoke-title" className="mt-4 text-4xl leading-tight md:text-5xl">Custom-made Pakistani dresses in the UK</h2>
            <p className="mt-5 max-w-md text-sm leading-7 text-white/85">
              Choose a silk suit, enter your measurements in inches and tell us how you like
              your sleeves, neckline and hem. We stitch each piece to your measurements.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-6">
              <Link href="/shop?fit=custom" className="btn btn-light rounded-full">Shop custom dresses</Link>
              <Link href="/size-guide" className="text-sm underline underline-offset-4">How to measure</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Brand story editorial */}
      <section className="mx-auto max-w-7xl px-4 py-20 md:px-8">
        <div className="grid gap-12 lg:grid-cols-2 items-center">
          <div className="space-y-6">
            <p className="eyebrow">The Brand</p>
            <h2 className="font-display text-4xl md:text-5xl text-maroon">Heritage Craftsmanship, Modern Refinement</h2>
            <p className="text-muted leading-relaxed">
              Rooted in Pakistani heritage and based in Manchester, Aiza by Liyaana creates timeless luxury silk
              ensembles finished with handwork — dabka, sequins, cut dana, pearls and Swarovski crystals.
            </p>
            <p className="text-muted leading-relaxed">
              Choose made-to-measure tailoring for a personal fit, or look for ready-to-ship sizes on selected designs.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/about-us" className="btn btn-dark rounded-full">About Aiza</Link>
              <Link href="/contact" className="btn btn-outline rounded-full">Speak to Our Team</Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-sand">
              <Image src="/images/brand-about.webp" alt="About Aiza by Liyaana" fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover object-top" />
            </div>
            <div className="relative aspect-[3/4] mt-8 overflow-hidden rounded-lg bg-sand">
              <Image src="/images/brand-director.webp" alt="Our Creative Director" fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover object-top" />
            </div>
          </div>
        </div>
      </section>

      <section id="faq" aria-labelledby="faq-heading" className="border-t border-sand bg-ivory">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-[2fr_3fr] md:gap-16 md:px-8 md:py-24">
          <div>
            <p className="eyebrow">Client care</p>
            <h2 id="faq-heading" className="mt-4 max-w-sm text-4xl leading-tight text-maroon md:text-5xl">
              Frequently asked <em>questions</em>
            </h2>
            <Link href="/contact" className="mt-6 inline-flex gap-3 border-b border-gold pb-1 text-sm text-maroon">
              Contact our team <span aria-hidden="true">&#8599;</span>
            </Link>
          </div>
          <FaqList />
        </div>
      </section>
    </>
  );
}
