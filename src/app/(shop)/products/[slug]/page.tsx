import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AddToBagForm } from "@/components/shop/AddToBagForm";
import { Breadcrumbs } from "@/components/shop/Breadcrumbs";
import { JsonLd } from "@/components/shop/JsonLd";
import { ProductCard } from "@/components/shop/ProductCard";
import { ProductGallery } from "@/components/shop/ProductGallery";
import { db } from "@/lib/db";
import { formatGBP } from "@/lib/money";
import { site } from "@/lib/site";
import { parseSizes } from "@/lib/sizes";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await db.product.findFirst({ where: { slug, isActive: true }, include: { images: { take: 1, orderBy: { sortOrder: "asc" } } } });
  if (!p) return { title: "Product not found" };
  return {
    title: p.metaTitle || `${p.name} — ${p.fabric || "Luxury Silk Suit"}`,
    description: p.metaDescription || p.shortDescription || `Shop ${p.name} at ${site.name}.`,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: {
      title: p.name,
      description: p.shortDescription || undefined,
      images: p.images[0]?.url ? [p.images[0].url] : ["/images/og-default.png"],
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

  const customOnly = product.allowCustomStitching && !parseSizes(product.sizes).length;
  const price = product.pricePence + (customOnly ? product.stitchingFeePence : 0);
  const onSale = product.compareAtPence && product.compareAtPence > price;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 md:px-8 space-y-16">
      <Breadcrumbs
        items={[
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
            <p className="eyebrow">{product.category.name}</p>
            <h1 className="font-display text-4xl md:text-5xl mt-1">{product.name}</h1>
            <p className="mt-3 text-2xl">
              {onSale && <s className="mr-3 text-lg text-muted">{formatGBP(product.compareAtPence!)}</s>}
              <span className={onSale ? "text-maroon" : ""}>{formatGBP(price)}</span>
              <span className="ml-2 text-xs text-muted uppercase tracking-wider">inc. VAT</span>
            </p>
            <p className="mt-1 text-xs text-muted">
              SKU: {product.sku} · {product.stock > 0 ? `${product.stock} ${product.allowCustomStitching ? "order slots" : "units"} available` : "Out of stock"}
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
              sizes: parseSizes(product.sizes),
              allowCustomStitching: product.allowCustomStitching,
              stitchingFeePence: product.stitchingFeePence,
            }}
          />

          <div className="border-t border-sand pt-6 space-y-4">
            <h2 className="font-display text-2xl">Fabric &amp; Work Details</h2>
            <dl className="grid grid-cols-2 gap-y-2 text-sm">
              {product.fabric && (<><dt className="text-muted">Fabric</dt><dd>{product.fabric}</dd></>)}
              {product.color && (<><dt className="text-muted">Colour</dt><dd>{product.color}</dd></>)}
              {product.workType && (<><dt className="text-muted">Work / Embellishment</dt><dd>{product.workType}</dd></>)}
              <dt className="text-muted">Collection</dt><dd>{product.category.name}</dd>
            </dl>
            {product.description && (
              <div className="prose-aiza text-sm whitespace-pre-line">{product.description}</div>
            )}
          </div>

          <div className="border-t border-sand pt-6">
            <h2 className="font-display text-2xl mb-3">Care Instructions</h2>
            <ul className="list-disc pl-5 space-y-1 text-sm text-muted">
              {product.careInstructions ? (
                product.careInstructions.split("\n").filter(Boolean).map((line) => <li key={line}>{line}</li>)
              ) : (
                <>
                  <li>Dry clean only.</li>
                  <li>Do not wash, soak, or bleach.</li>
                  <li>Avoid direct contact with perfumes or harsh chemicals.</li>
                  <li>Store in a cool, dry place away from direct sunlight.</li>
                  <li>Iron on low heat from the reverse side; avoid heat on embroidery.</li>
                </>
              )}
            </ul>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="border-t border-sand pt-16 space-y-10">
          <h2 className="font-display text-3xl text-center">You May Also Like</h2>
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4 md:gap-8">
            {related.map((r) => (
              <ProductCard key={r.id} product={r} />
            ))}
          </div>
        </section>
      )}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          description: product.shortDescription || product.description || undefined,
          sku: product.sku,
          image: product.images.map((i) => `${site.url}${i.url}`),
          brand: { "@type": "Brand", name: site.name },
          offers: {
            "@type": "Offer",
            url: `${site.url}/products/${product.slug}`,
            priceCurrency: "GBP",
            price: (price / 100).toFixed(2),
            availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            itemCondition: "https://schema.org/NewCondition",
          },
        }}
      />
    </div>
  );
}
