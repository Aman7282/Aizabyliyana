import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToBagForm } from "@/components/shop/AddToBagForm";
import { Breadcrumbs } from "@/components/shop/Breadcrumbs";
import { FaqList, type FaqItem } from "@/components/shop/FaqList";
import { JsonLd } from "@/components/shop/JsonLd";
import { ProductCard } from "@/components/shop/ProductCard";
import { ProductGallery } from "@/components/shop/ProductGallery";
import { db } from "@/lib/db";
import { formatGBP } from "@/lib/money";
import { enabledPaymentMethods } from "@/lib/payments";
import { shippingConfig } from "@/lib/shipping";
import { site } from "@/lib/site";
import { parseSizes } from "@/lib/sizes";

export const dynamic = "force-dynamic";

function buildProductFaqs(p: {
  name: string;
  fabric: string | null;
  color: string | null;
  workType: string | null;
  categoryName: string;
  priceFormatted: string;
  allowCustomStitching: boolean;
}): FaqItem[] {
  const fabric = p.fabric || p.categoryName;
  const color = p.color ? `${p.color.toLowerCase()} ` : "";
  const work = p.workType || "traditional Pakistani artisanal hand embroidery";

  return [
    {
      q: `Where is the ${p.name} ${p.categoryName} dress made, and do you deliver across the UK?`,
      a: `The ${p.name} ensemble is authentically handcrafted in Pakistan by skilled karigars using ${fabric} and ${work}, then inspected and dispatched from our Manchester, UK studio with tracked delivery across London, Birmingham, Manchester, Bradford, Leeds, Glasgow and all UK postcodes (free UK delivery over ${formatGBP(shippingConfig.freeThresholdPence)}).`,
    },
    {
      q: `How do I book ${p.name} custom-stitched to my exact measurements in the UK?`,
      a: p.allowCustomStitching
        ? `Simply click 'Book This Custom Dress' on this page. A guided 2-step booking form opens where you enter the wearer’s name, your 9 shirt/kameez and 8 trouser measurements in inches, plus any sleeve, neckline or modesty requests, and complete your UK order in GBP (${p.priceFormatted} inc. VAT).`
        : `Select your preferred UK standard size on this page and proceed to our secure UK checkout, or message our Manchester team on WhatsApp (${site.phone}) for sizing advice.`,
    },
    {
      q: `What occasions is ${p.name} (${p.color || p.categoryName}) best suited for?`,
      a: `Crafted in luminous ${color}${fabric.toLowerCase()} with ${work.toLowerCase()}, ${p.name} is designed for UK Asian weddings, Walima and Nikkah receptions, Eid celebrations, formal dinners and festive gatherings where effortless Pakistani luxury meets modern British elegance.`,
    },
    {
      q: `Can I customise the sleeve length, neckline modesty or trouser cut on ${p.name}?`,
      a: `Yes. Because each bespoke ${p.name} suit is tailored individually in Pakistan for our UK clients, you can specify full-length lined sleeves, higher necklines, longer kameez length or your preferred trouser silhouette inside the Styling & Modesty Notes field when booking.`,
    },
    {
      q: `How long will my custom-made ${p.name} dress take to arrive in the UK?`,
      a: `Bespoke Pakistani hand-embellished and custom-stitched orders typically arrive within 2 to 4 weeks, including artisanal handwork in Pakistan, quality inspection in Manchester, and tracked UK courier delivery. If you have an upcoming wedding or Eid date, add your event date in the booking notes or message us on WhatsApp.`,
    },
    {
      q: `How do I care for ${p.name} (${fabric})?`,
      a: `${p.name} is crafted from delicate ${fabric.toLowerCase()} with hand-applied embellishments and must be specialist dry cleaned only. Store flat or on a padded hanger in a breathable garment cover away from direct sunlight, and steam gently from the reverse side avoiding embroidery.`,
    },
  ];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await db.product.findFirst({
    where: { slug, isActive: true },
    include: { category: true, images: { take: 1, orderBy: { sortOrder: "asc" } } },
  });
  if (!p) return { title: "Product not found" };

  const fabric = p.fabric || p.category.name;
  const color = p.color ? `${p.color} ` : "";
  const seoTitle =
    p.metaTitle || `${p.name} — ${color}${fabric} Custom Pakistani Dress UK | Made in Pakistan`;
  const seoDesc =
    p.metaDescription ||
    `${p.shortDescription || `Shop ${p.name} in ${color}${fabric}.`} Handcrafted in Pakistan & delivered from Manchester across the UK. Book custom-stitched to your measurements.`;

  return {
    title: seoTitle,
    description: seoDesc,
    keywords: [
      p.name,
      `${p.name} Pakistani dress UK`,
      `${color}${fabric} suit UK`,
      `custom made Pakistani dress UK`,
      `Pakistani clothes made in Pakistan UK delivery`,
      `${p.category.name} Pakistani formal wear`,
      `bespoke Pakistani wedding guest outfit UK`,
      `Pakistani Eid silk suit Manchester`,
      site.name,
    ],
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: {
      title: seoTitle,
      description: seoDesc,
      url: `${site.url}/products/${p.slug}`,
      type: "website",
      locale: "en_GB",
      images: p.images[0]?.url ? [p.images[0].url] : ["/images/aiza-social.png"],
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await db.product.findFirst({
    where: { slug, isActive: true },
    include: {
      category: true,
      images: { orderBy: { sortOrder: "asc" } },
    },
  });
  if (!product) notFound();

  const related = await db.product.findMany({
    where: { isActive: true, categoryId: product.categoryId, id: { not: product.id } },
    take: 4,
    include: { images: { orderBy: { sortOrder: "asc" }, take: 2 }, category: { select: { name: true } } },
  });

  const sizes = parseSizes(product.sizes);
  const customOnly = product.allowCustomStitching && !sizes.length;
  const price = product.pricePence + (customOnly ? product.stitchingFeePence : 0);
  const onSale = product.compareAtPence && product.compareAtPence > price;
  const priceFormatted = formatGBP(price);

  const customAdminFaqs: FaqItem[] = Array.isArray(product.faqs)
    ? product.faqs
        .filter(
          (item): item is { q: string; a: string } =>
            Boolean(item) && typeof item === "object" && typeof (item as any).q === "string" && typeof (item as any).a === "string",
        )
        .map((item) => ({ q: item.q, a: item.a }))
    : [];

  const productFaqs =
    customAdminFaqs.length > 0
      ? customAdminFaqs
      : buildProductFaqs({
          name: product.name,
          fabric: product.fabric,
          color: product.color,
          workType: product.workType,
          categoryName: product.category.name,
          priceFormatted,
          allowCustomStitching: product.allowCustomStitching,
        });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 md:px-8 space-y-16">
      <Breadcrumbs
        items={[
          { name: "Collections", href: "/collections" },
          { name: product.category.name, href: `/collections/${product.category.slug}` },
          { name: product.name, href: `/products/${product.slug}` },
        ]}
      />

      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ProductGallery images={product.images} name={product.name} videoUrl={product.videoUrl} />
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div>
            <p className="eyebrow">
              {product.category.name} · Made in Pakistan · UK Delivery
            </p>
            <h1 className="font-display text-4xl md:text-5xl mt-1">
              {product.name}
              {product.color ? (
                <span className="block text-xl md:text-2xl text-muted font-normal mt-1">
                  {product.color} {product.fabric || product.category.name} Pakistani Suit
                </span>
              ) : null}
            </h1>
            <p className="mt-3 text-2xl">
              {onSale && <s className="mr-3 text-lg text-muted">{formatGBP(product.compareAtPence!)}</s>}
              <span className={onSale ? "text-maroon" : ""}>{priceFormatted}</span>
              <span className="ml-2 text-xs text-muted uppercase tracking-wider">GBP · inc. UK VAT</span>
            </p>
            <p className="mt-1 text-xs text-muted">
              SKU: {product.sku} ·{" "}
              {product.stock > 0
                ? `${product.stock} ${product.allowCustomStitching ? "bespoke tailoring slots" : "units"} available`
                : "Out of stock"}{" "}
              · Dispatched from Manchester, UK
            </p>
          </div>

          {product.shortDescription && <p className="text-muted leading-relaxed">{product.shortDescription}</p>}

          <AddToBagForm
            product={{
              id: product.id,
              slug: product.slug,
              name: product.name,
              image: product.images[0]?.url || "/images/placeholder.svg",
              pricePence: product.pricePence,
              stock: product.stock,
              sizes,
              allowCustomStitching: product.allowCustomStitching,
              stitchingFeePence: product.stitchingFeePence,
            }}
            paymentMethods={enabledPaymentMethods()}
            shippingConfig={shippingConfig}
          />

          <div className="border-t border-sand pt-6 space-y-4">
            <h2 className="font-display text-2xl">Fabric, Artisanal Handwork &amp; Origin</h2>
            <dl className="grid grid-cols-2 gap-y-2 text-sm">
              {product.fabric && (
                <>
                  <dt className="text-muted">Fabric</dt>
                  <dd>{product.fabric}</dd>
                </>
              )}
              {product.color && (
                <>
                  <dt className="text-muted">Colour Palette</dt>
                  <dd>{product.color}</dd>
                </>
              )}
              {product.workType && (
                <>
                  <dt className="text-muted">Hand Embellishment</dt>
                  <dd>{product.workType}</dd>
                </>
              )}
              <dt className="text-muted">Crafted In</dt>
              <dd>Pakistan (Artisanal Handwork &amp; Bespoke Tailoring)</dd>
              <dt className="text-muted">UK Studio &amp; Dispatch</dt>
              <dd>Manchester, United Kingdom (Tracked UK Delivery)</dd>
              <dt className="text-muted">Collection</dt>
              <dd>
                <Link href={`/collections/${product.category.slug}`} className="text-maroon underline">
                  {product.category.name}
                </Link>
              </dd>
            </dl>
            {product.description && (
              <div className="prose-aiza text-sm whitespace-pre-line">{product.description}</div>
            )}
          </div>

          <div className="border-t border-sand pt-6">
            <h2 className="font-display text-2xl mb-3">Silk Care Instructions</h2>
            <ul className="list-disc pl-5 space-y-1 text-sm text-muted">
              {product.careInstructions ? (
                product.careInstructions
                  .split("\n")
                  .filter(Boolean)
                  .map((line) => <li key={line}>{line}</li>)
              ) : (
                <>
                  <li>Specialist dry clean only.</li>
                  <li>Do not machine wash, soak, or bleach.</li>
                  <li>Avoid direct contact with perfumes or harsh chemicals on handwork.</li>
                  <li>Store in a cool, dry place away from direct sunlight.</li>
                  <li>Steam or iron on low heat from the reverse side; avoid heat on embroidery.</li>
                </>
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* SEO Editorial Block: Made in Pakistan for the UK */}
      <section
        aria-labelledby="craft-uk-heading"
        className="rounded-xl border border-sand bg-ivory p-8 md:p-12 grid gap-8 md:grid-cols-3"
      >
        <div className="md:col-span-2 space-y-3">
          <p className="eyebrow">Authentic Pakistani Couture in Britain</p>
          <h2 id="craft-uk-heading" className="font-display text-3xl text-maroon">
            Why UK Clients Choose {product.name} — Handcrafted in Pakistan, Delivered from Manchester
          </h2>
          <p className="text-sm text-muted leading-relaxed">
            Every <strong>{product.name}</strong> ensemble combines authentic Pakistani textile heritage with the
            reliability of a UK-based luxury house. Woven in {product.fabric || product.category.name} and embellished
            by hand with {product.workType?.toLowerCase() || "fine zardozi, dabka and crystal work"} in Pakistan, each
            suit is tailored to your personal inch measurements and inspected at our Manchester studio before tracked
            dispatch to your door anywhere in the United Kingdom.
          </p>
          <p className="text-sm text-muted leading-relaxed">
            Ideal for UK Pakistani weddings, Nikkah &amp; Walima guests, Eid-ul-Fitr, Eid-ul-Adha and formal evening
            receptions — priced transparently in GBP with UK customer support on WhatsApp and email.
          </p>
        </div>
        <div className="rounded-lg bg-white p-6 border border-sand space-y-3 text-xs">
          <h3 className="font-display text-xl text-ink">3-Step Custom Booking</h3>
          <ol className="space-y-2 text-muted list-decimal pl-4 leading-relaxed">
            <li>
              Click <strong>Book This Custom Dress</strong> above and enter your shirt &amp; trouser measurements in
              inches.
            </li>
            <li>
              Our master tailors &amp; karigars in Pakistan hand-embellish and stitch your {product.name} suit to your
              exact fit.
            </li>
            <li>
              Quality-checked in Manchester and delivered via tracked UK courier (free over{" "}
              {formatGBP(shippingConfig.freeThresholdPence)}).
            </li>
          </ol>
        </div>
      </section>

      {/* Product-Specific FAQ Section */}
      <section aria-labelledby="product-faq-heading" className="border-t border-sand pt-16">
        <div className="grid gap-10 md:grid-cols-[2fr_3fr] md:gap-16">
          <div className="space-y-4">
            <p className="eyebrow">Questions About {product.name}</p>
            <h2 id="product-faq-heading" className="font-display text-3xl md:text-4xl text-maroon leading-tight">
              {product.name} — Sizing, Pakistani Craftsmanship &amp; UK Delivery FAQs
            </h2>
            <p className="text-sm text-muted leading-relaxed">
              Need personal help measuring for <strong>{product.name}</strong>? Our Manchester team is available on
              WhatsApp and email to guide you before we begin stitching.
            </p>
            <Link href="/size-guide" className="inline-block text-sm text-maroon underline underline-offset-4">
              View UK Size &amp; Measurement Guide →
            </Link>
          </div>
          <FaqList items={productFaqs} />
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-sand pt-16 space-y-10">
          <div className="text-center space-y-2">
            <p className="eyebrow">Explore More in {product.category.name}</p>
            <h2 className="font-display text-3xl">You May Also Like</h2>
          </div>
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4 md:gap-8">
            {related.map((r) => (
              <ProductCard key={r.id} product={r} />
            ))}
          </div>
        </section>
      )}

      {/* Rich Schema.org Structured Data: Product + Product-Specific FAQPage */}
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Product",
            "@id": `${site.url}/products/${product.slug}#product`,
            name: `${product.name}${product.color ? ` — ${product.color}` : ""} ${product.fabric || product.category.name} Pakistani Suit`,
            description: product.shortDescription || product.description || undefined,
            sku: product.sku,
            mpn: product.sku,
            category: product.category.name,
            material: product.fabric || product.category.name,
            color: product.color || undefined,
            countryOfOrigin: { "@type": "Country", name: "Pakistan" },
            audience: { "@type": "PeopleAudience", suggestedGender: "female", geographicArea: { "@type": "AdministrativeArea", name: "United Kingdom" } },
            image: product.images.map((i) => `${site.url}${i.url}`),
            brand: { "@type": "Brand", name: site.name },
            offers: {
              "@type": "Offer",
              url: `${site.url}/products/${product.slug}`,
              priceCurrency: "GBP",
              price: (price / 100).toFixed(2),
              availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
              itemCondition: "https://schema.org/NewCondition",
              seller: { "@type": "Organization", name: site.name },
              areaServed: { "@type": "Country", name: "GB" },
              shippingDetails: {
                "@type": "OfferShippingDetails",
                shippingDestination: { "@type": "DefinedRegion", addressCountry: "GB" },
                shippingRate: {
                  "@type": "MonetaryAmount",
                  value: price >= shippingConfig.freeThresholdPence ? "0.00" : (shippingConfig.ukPence / 100).toFixed(2),
                  currency: "GBP",
                },
              },
              hasMerchantReturnPolicy: {
                "@type": "MerchantReturnPolicy",
                applicableCountry: "GB",
                returnPolicyCategory: product.allowCustomStitching && !sizes.length
                  ? "https://schema.org/MerchantReturnNotPermitted"
                  : "https://schema.org/MerchantReturnFiniteReturnWindow",
                merchantReturnDays: 14,
              },
            },
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "@id": `${site.url}/products/${product.slug}#faq`,
            mainEntity: productFaqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          },
        ]}
      />
    </div>
  );
}
