import Link from "next/link";
import { notFound } from "next/navigation";
import { MANAGERS, requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { getWebsiteMediaLibrary } from "@/lib/media-library";
import { parseSizes } from "@/lib/sizes";
import { ProductForm, type ProductFaqRow } from "../ProductForm";

function parseProductFaqs(raw: unknown): ProductFaqRow[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is { q: string; a: string } =>
        Boolean(item) && typeof item === "object" && typeof (item as any).q === "string" && typeof (item as any).a === "string",
    )
    .map((item) => ({ q: item.q, a: item.a }));
}

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin({ roles: MANAGERS });
  const { id } = await params;
  const { saved } = await searchParams;
  const [product, categories, mediaLibrary] = await Promise.all([
    db.product.findUnique({ where: { id }, include: { images: { orderBy: { sortOrder: "asc" } } } }),
    db.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { id: true, name: true } }),
    getWebsiteMediaLibrary(),
  ]);
  if (!product) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-4xl">Edit: {product.name}</h1>
          <Link href={`/products/${product.slug}`} target="_blank" className="text-xs text-maroon underline">
            View on storefront ↗
          </Link>
        </div>
        <Link href="/admin/products" className="text-sm underline text-muted">
          ← Back to products
        </Link>
      </div>
      {saved && (
        <p className="rounded border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          Product saved successfully.
        </p>
      )}
      <ProductForm
        categories={categories}
        mediaLibrary={mediaLibrary}
        product={{
          ...product,
          sizes: parseSizes(product.sizes),
          faqs: parseProductFaqs(product.faqs),
        }}
      />
    </div>
  );
}
