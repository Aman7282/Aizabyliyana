import type { Metadata } from "next";
import { ProductCard } from "@/components/shop/ProductCard";
import { db } from "@/lib/db";

export const metadata: Metadata = {
  title: "Search",
  robots: { index: false, follow: true },
};

export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const raw = (await searchParams).q || "";
  const q = raw.trim().slice(0, 80);

  const products = q
    ? await db.product.findMany({
        where: {
          isActive: true,
          OR: [
            { name: { contains: q } },
            { fabric: { contains: q } },
            { color: { contains: q } },
            { shortDescription: { contains: q } },
            { category: { name: { contains: q } } },
          ],
        },
        include: { images: { orderBy: { sortOrder: "asc" }, take: 2 }, category: { select: { name: true } } },
        take: 40,
      })
    : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 md:px-8 space-y-10">
      <div>
        <p className="eyebrow">Search</p>
        <h1 className="font-display text-4xl mt-1">{q ? `Results for “${q}”` : "Search our collection"}</h1>
        {q && <p className="text-sm text-muted mt-2">{products.length} matching {products.length === 1 ? "design" : "designs"}</p>}
      </div>
      {products.length === 0 ? (
        <p className="py-12 text-muted">{q ? "No designs matched your search. Try searching for silk, black, peach, or emerald." : "Enter a keyword above."}</p>
      ) : (
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4 md:gap-8">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
