import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/shop/Breadcrumbs";
import { ProductCard } from "@/components/shop/ProductCard";
import { db } from "@/lib/db";

export const metadata: Metadata = {
  title: "Shop All Luxury Pakistani Silk Suits",
  description:
    "Browse the full Aiza by Liyaana collection of hand-embellished pure silk and pure sheesha silk suits with UK delivery and bespoke stitching.",
  keywords: ["Pakistani silk suits UK", "hand embellished Pakistani dresses", "custom stitched silk suits"],
  alternates: { canonical: "/shop" },
};

export const dynamic = "force-dynamic";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string; category?: string; fit?: string }>;
}) {
  const { sort = "newest", category, fit } = await searchParams;
  const orderBy =
    sort === "price_asc"
      ? ({ pricePence: "asc" } as const)
      : sort === "price_desc"
        ? ({ pricePence: "desc" } as const)
        : ({ createdAt: "desc" } as const);

  const [categories, products] = await Promise.all([
    db.category.findMany({ where: { isActive: true }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
    db.product.findMany({
      where: { isActive: true, ...(fit === "custom" ? { allowCustomStitching: true } : {}), ...(category ? { category: { slug: category } } : {}) },
      orderBy,
      include: { images: { orderBy: { sortOrder: "asc" }, take: 2 }, category: { select: { name: true } } },
    }),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 md:px-8 space-y-10">
      <Breadcrumbs items={[{ name: "Shop", href: "/shop" }]} />

      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between border-b border-sand pb-8">
        <div>
          <p className="eyebrow">All Designs</p>
          <h1 className="font-display text-4xl md:text-5xl mt-2">{fit === "custom" ? "Custom-made dresses" : "Shop Collection"}</h1>
          <p className="text-sm text-muted mt-2">{products.length} {products.length === 1 ? "design" : "designs"}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-wider">
          <Link href="/shop" className={`px-3 py-1.5 rounded-full border ${!category && !fit ? "border-maroon bg-maroon text-white" : "border-sand"}`}>
            All
          </Link>
          <Link href="/shop?fit=custom" className={`rounded-full border px-3 py-1.5 ${fit === "custom" ? "bg-maroon text-white" : "border-sand"}`}>Custom made</Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/collections/${c.slug}`}
              className={`px-3 py-1.5 rounded-full border hover:border-maroon ${category === c.slug ? "border-maroon bg-maroon text-white" : "border-sand"}`}
            >
              {c.name}
            </Link>
          ))}
          <div className="ml-2 flex gap-2 border-l border-sand pl-4">
            {[
              ["newest", "Newest"],
              ["price_asc", "Price ↑"],
              ["price_desc", "Price ↓"],
            ].map(([k, label]) => (
              <Link key={k} href={`/shop?sort=${k}${fit === "custom" ? "&fit=custom" : ""}`} className={`hover:text-maroon ${sort === k ? "text-maroon font-medium underline" : "text-muted"}`}>
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {products.length === 0 ? (
        <p className="py-16 text-center text-muted">No products found.</p>
      ) : (
        <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4 md:gap-8">
          {products.map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 4} />
          ))}
        </div>
      )}
    </div>
  );
}
