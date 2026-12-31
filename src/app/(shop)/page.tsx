import { productName, productSlug } from "@/lib/product-seo";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FAQS, FaqList } from "@/components/shop/FaqList";
import { HeroCarousel } from "@/components/shop/HeroCarousel";
import { NeedleIcon, ReturnIcon, ShieldIcon, TruckIcon } from "@/components/shop/Icons";
import { JsonLd } from "@/components/shop/JsonLd";
import { ProductCard } from "@/components/shop/ProductCard";
import { db } from "@/lib/db";
import { formatGBP } from "@/lib/money";
import { shippingConfig } from "@/lib/shipping";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: `${site.name} | Custom-Made Pakistani Silk Dresses UK — Handcrafted in Pakistan`,
  description:
    "Shop luxury Pakistani pure silk & sheesha silk dresses in the UK, authentically handcrafted in Pakistan and dispatched from Manchester. Book custom-stitched suits made to your measurements for weddings, Eid & formals.",
  keywords: [
    "Pakistani dresses UK",
    "custom made Pakistani dresses UK",
    "Pakistani clothes made in Pakistan UK delivery",
    "luxury Pakistani silk suits UK",
    "pure sheesha silk Pakistani suit",
    "Pakistani designer clothes Manchester",
    "Pakistani wedding guest dresses UK",
    "Pakistani Eid outfits UK",
    "bespoke stitched salwar kameez UK",
    "Aiza by Liyaana",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    title: `${site.name} | Custom-Made Pakistani Silk Dresses UK`,
    description:
      "Hand-embellished pure silk & sheesha silk Pakistani formals crafted in Pakistan and delivered from Manchester across the UK.",
    url: site.url,
    type: "website",
    locale: "en_GB",
    images: ["/images/hero-jahan-ara.webp"],
  },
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
        <section className="bg-ivory py-20" aria-labelledby="collections-heading">
          <div className="mx-auto max-w-7xl px-4 md:px-8">
            <div className="text-center mb-12 space-y-2">
              <p className="eyebrow">Woven &amp; Hand-Embellished in Pakistan</p>
              <h2 id="collections-heading" className="font-display text-4xl md:text-5xl">
                Luxury Pakistani Silk Collections in the UK
              </h2>
              <p className="text-sm text-muted max-w-2xl mx-auto">
                Explore pure silk and luminous pure sheesha silk suits crafted by master artisans in Pakistan and
                delivered across the United Kingdom from our Manchester studio.
              </p>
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
                    alt={`${c.name} Pakistani suits UK — ${site.name}`}
                    fill
                    sizes="(min-width:768px) 50vw, 100vw"
                    className="object-cover object-top opacity-80 transition duration-700 group-hover:scale-105 group-hover:opacity-65"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex flex-col justify-end p-8 text-white">
                    <p className="eyebrow">{c._count.products} Bespoke Designs</p>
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
            { Icon: TruckIcon, title: "Manchester UK Dispatch", sub: `Free UK delivery over ${formatGBP(shippingConfig.freeThresholdPence)}` },
            { Icon: NeedleIcon, title: "Made in Pakistan", sub: "Hand-stitched to your inches" },
            { Icon: ShieldIcon, title: "Secure GBP Checkout", sub: "Stripe, PayPal, Bank & COD" },
            { Icon: ReturnIcon, title: "UK Consumer Protected", sub: "Clear UK legal & support policies" },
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
      <section className="mx-auto max-w-7xl px-4 py-20 md:px-8" aria-labelledby="signature-edit-heading">
        <div className="text-center mb-14 space-y-3">
          <p className="eyebrow">{site.motto}</p>
          <h2 id="signature-edit-heading" className="font-display text-4xl md:text-5xl text-maroon">
            The Signature Pakistani Silk Edit
          </h2>
          <p className="text-muted max-w-2xl mx-auto text-sm">
            Discover our hand-embellished Pakistani pure silk and sheesha silk formals for UK weddings, Eid, Nikkah &amp;
            festive evenings — click any design to book your custom-stitched dress.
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
            View All 15 Pakistani Silk Designs
          </Link>
        </div>
      </section>

      {/* Bespoke Tailoring Banner */}
      <section className="bg-maroon-dark text-white" aria-labelledby="bespoke-title">
        <div className="mx-auto grid max-w-7xl items-center md:grid-cols-2">
          <div className="relative min-h-64 self-stretch overflow-hidden md:min-h-96">
            <Image
              src="/images/hero-feroza.webp"
              alt="Hand-embellished Feroza emerald pure sheesha silk Pakistani suit"
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover object-[50%_40%]"
            />
          </div>
          <div className="px-6 py-12 md:p-16">
            <p className="eyebrow !text-[#efd4a5]">Made in Pakistan · Delivered Across the UK</p>
            <h2 id="bespoke-title" className="mt-4 text-4xl leading-tight md:text-5xl">
              Book Your Custom-Made Pakistani Dress Online
            </h2>
            <p className="mt-5 max-w-md text-sm leading-7 text-white/85">
              Select any pure silk or sheesha silk suit, click <strong>Book This Custom Dress</strong>, and share your
              shirt and trouser measurements in inches along with sleeve, neckline or modesty notes. Tailored by our
              artisans in Pakistan and dispatched from Manchester.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-6">
              <Link href="/shop" className="btn btn-light rounded-full">
                Book a Custom Dress
              </Link>
              <Link href="/size-guide" className="text-sm underline underline-offset-4">
                How to take measurements
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Brand story + SEO Editorial section */}
      <section className="mx-auto max-w-7xl px-4 py-20 md:px-8" aria-labelledby="brand-story-heading">
        <div className="grid gap-12 lg:grid-cols-2 items-center">
          <div className="space-y-6">
            <p className="eyebrow">Pakistani Heritage · Manchester Studio</p>
            <h2 id="brand-story-heading" className="font-display text-4xl md:text-5xl text-maroon">
              Authentic Pakistani Craftsmanship, Tailored for the UK
            </h2>
            <p className="text-muted leading-relaxed">
              Rooted in traditional Pakistani couture and headquartered in <strong>Manchester, United Kingdom</strong>,{" "}
              <strong>Aiza by Liyaana</strong> bridges authentic South Asian handwork with effortless British luxury.
              Every garment is crafted in Pakistan from pure silk and pure sheesha silk, adorned by hand with{" "}
              <em>dabka, zardozi, pulse work, cut dana, layered pearls and Swarovski crystals</em>.
            </p>
            <p className="text-muted leading-relaxed">
              Whether you are dressing for an Asian wedding reception in London, an Eid celebration in Birmingham or a
              formal evening in Manchester, our made-to-measure booking process ensures every kameez and trouser drapes
              to your exact silhouette — backed by UK GBP pricing and responsive local client care.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/about-us" className="btn btn-dark rounded-full">
                Our Story
              </Link>
              <Link href="/contact" className="btn btn-outline rounded-full">
                Speak to Manchester Team
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-sand">
              <Image
                src="/images/brand-about.webp"
                alt="Aiza by Liyaana Pakistani luxury silk craftsmanship"
                fill
                sizes="(min-width:1024px) 25vw, 50vw"
                className="object-cover object-top"
              />
            </div>
            <div className="relative aspect-[3/4] mt-8 overflow-hidden rounded-lg bg-sand">
              <Image
                src="/images/brand-director.webp"
                alt="Aiza by Liyaana Manchester UK luxury Pakistani fashion label"
                fill
                sizes="(min-width:1024px) 25vw, 50vw"
                className="object-cover object-top"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Homepage FAQ Section */}
      <section id="faq" aria-labelledby="faq-heading" className="border-t border-sand bg-ivory">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-[2fr_3fr] md:gap-16 md:px-8 md:py-24">
          <div>
            <p className="eyebrow">UK Client Care &amp; Tailoring Guide</p>
            <h2 id="faq-heading" className="mt-4 max-w-sm text-4xl leading-tight text-maroon md:text-5xl">
              Frequently asked <em>questions</em>
            </h2>
            <p className="mt-4 text-sm text-muted leading-relaxed max-w-sm">
              Everything you need to know about our made-in-Pakistan silk dresses, custom inch measurements, and UK
              delivery from Manchester.
            </p>
            <Link href="/contact" className="mt-6 inline-flex gap-3 border-b border-gold pb-1 text-sm text-maroon">
              Contact our Manchester team <span aria-hidden="true">&#8599;</span>
            </Link>
          </div>
          <FaqList />
        </div>
      </section>

      {/* Homepage Rich Schema.org Structured Data: ClothingStore + WebSite + ItemList + FAQPage */}
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "ClothingStore",
            "@id": `${site.url}/#store`,
            name: site.name,
            description:
              "Manchester-based luxury Pakistani fashion house offering custom-made pure silk and pure sheesha silk dresses handcrafted in Pakistan and delivered across the UK.",
            url: site.url,
            logo: `${site.url}/images/aiza-studio.svg`,
            image: `${site.url}/images/hero-jahan-ara.webp`,
            telephone: site.phone,
            email: site.email,
            priceRange: "££",
            currenciesAccepted: "GBP",
            paymentAccepted: "Credit Card, Apple Pay, Google Pay, PayPal, Bank Transfer, Cash on Delivery",
            address: {
              "@type": "PostalAddress",
              addressLocality: "Manchester",
              addressRegion: "Greater Manchester",
              addressCountry: "GB",
            },
            areaServed: { "@type": "Country", name: "United Kingdom" },
            sameAs: Object.values(site.social),
          },
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            "@id": `${site.url}/#website`,
            url: site.url,
            name: site.name,
            inLanguage: "en-GB",
            potentialAction: {
              "@type": "SearchAction",
              target: `${site.url}/search?q={search_term_string}`,
              "query-input": "required name=search_term_string",
            },
          },
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Featured Custom-Made Pakistani Silk Dresses UK",
            itemListElement: featured.map((p, idx) => ({
              "@type": "ListItem",
              position: idx + 1,
              url: `${site.url}/products/${productSlug(p.slug)}`,
              name: productName(p),
            })),
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "@id": `${site.url}/#faq-schema`,
            mainEntity: FAQS.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          },
        ]}
      />
    </>
  );
}
