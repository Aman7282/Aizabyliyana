import Image from "next/image";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatGBP } from "@/lib/money";

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireAdmin();
  const q = ((await searchParams).q || "").trim().slice(0, 80);

  const products = await db.product.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q } },
            { sku: { contains: q } },
          ],
        }
      : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      category: { select: { name: true } },
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">Products</h1>
          <p className="text-sm text-muted">{products.length} total items</p>
        </div>
        <Link href="/admin/products/new" className="btn bg-maroon text-white hover:bg-maroon-dark rounded">
          + New Product
        </Link>
      </div>

      <form className="flex gap-2 max-w-md">
        <input name="q" defaultValue={q} placeholder="Search name or SKU…" className="input" />
        <button className="btn btn-dark rounded">Filter</button>
      </form>

      <div className="admin-card overflow-x-auto">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>SKU</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr><td colSpan={7} className="text-center text-muted py-10">No products found.</td></tr>
            ) : (
              products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="relative h-12 w-10 flex-none overflow-hidden rounded bg-sand">
                        <Image src={p.images[0]?.url || "/images/placeholder.svg"} alt="" fill sizes="40px" className="object-cover" />
                      </div>
                      <div>
                        <p className="font-medium">{p.name}</p>
                        <p className="text-xs text-muted">/products/{p.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="text-xs font-mono">{p.sku}</td>
                  <td>{p.category.name}</td>
                  <td className="font-medium">{formatGBP(p.pricePence)}</td>
                  <td>
                    <span className={`badge ${p.stock <= 2 ? "bg-red-100 text-red-800" : "bg-emerald-50 text-emerald-800"}`}>
                      {p.stock}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${p.isActive ? "bg-emerald-100 text-emerald-800" : "bg-gray-200 text-gray-700"}`}>
                      {p.isActive ? "Active" : "Draft"}
                    </span>
                    {p.isFeatured && <span className="ml-1 badge bg-amber-100 text-amber-800">Featured</span>}
                  </td>
                  <td className="text-right">
                    <Link href={`/admin/products/${p.id}`} className="text-maroon hover:underline font-medium">
                      Edit
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
