import { productName, productSlug } from "@/lib/product-seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/shop/Breadcrumbs";
import { JsonLd } from "@/components/shop/JsonLd";
import { ProductCard } from "@/components/shop/ProductCard";
import { db } from "@/lib/db";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const cat = await db.category.findFirst({ where: { slug, isActive: true } });
  if (!cat) return { title: "Collection not found" };
  return {
    title: cat.metaTitle || `${cat.name} Collection`,
    description: cat.metaDescription || cat.description || `Shop ${cat.name} suits by ${site.name}.`,
    keywords: [cat.name + " suits UK", cat.name + " Pakistani formal wear", "custom stitched " + cat.name + " outfits"],
    alternates: { canonical: `/collections/${cat.slug}` },
  };
}

export default async function CollectionDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await db.category.findFirst({
    where: { slug, isActive: true },
    include: {
      products: {
        where: { isActive: true },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        include: { images: { orderBy: { sortOrder: "asc" }, take: 2 }, category: { select: { name: true } } },
      },
    },
  });
  if (!category) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 md:px-8 space-y-10">
      <Breadcrumbs
        items={[
          { name: "Collections", href: "/collections" },
          { name: category.name, href: `/collections/${category.slug}` },
        ]}
      />
      <div className="max-w-2xl space-y-3 border-b border-sand pb-8">
        <p className="eyebrow">Collection</p>
        <h1 className="font-display text-4xl md:text-5xl text-maroon">{category.name}</h1>
        {category.description && <p className="text-muted leading-relaxed">{category.description}</p>}
        <p className="text-xs uppercase tracking-widest text-muted pt-1">{category.products.length} designs</p>
      </div>

      {category.products.length === 0 ? (
        <p className="py-12 text-muted">No designs in this collection yet.</p>
      ) : (
        <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4 md:gap-8">
          {category.products.map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 4} />
          ))}
        </div>
      )}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: category.name,
          description: category.description || undefined,
          url: `${site.url}/collections/${category.slug}`,
          mainEntity: {
            "@type": "ItemList",
            itemListElement: category.products.map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              url: `${site.url}/products/${productSlug(p.slug)}`,
              name: productName(p),
            })),
          },
        }}
      />
    </div>
  );
}
