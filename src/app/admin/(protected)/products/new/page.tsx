import Link from "next/link";
import { MANAGERS, requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { getWebsiteMediaLibrary } from "@/lib/media-library";
import { ProductForm } from "../ProductForm";

export default async function NewProductPage() {
  await requireAdmin({ roles: MANAGERS });
  const [categories, mediaLibrary] = await Promise.all([
    db.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { id: true, name: true } }),
    getWebsiteMediaLibrary(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-4xl">New Product</h1>
        <Link href="/admin/products" className="text-sm underline text-muted">
          ← Back to products
        </Link>
      </div>
      <ProductForm categories={categories} mediaLibrary={mediaLibrary} />
    </div>
  );
}
