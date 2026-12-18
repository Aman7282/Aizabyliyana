import Image from "next/image";
import Link from "next/link";
import { MANAGERS, requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { CategoryCreateForm, DeleteCategoryButton } from "./CategoryForms";

export default async function AdminCategoriesPage() {
  await requireAdmin({ roles: MANAGERS });
  const categories = await db.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true } } },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl">Categories</h1>
        <p className="text-sm text-muted">Organise collections and SEO category URLs.</p>
      </div>

      <CategoryCreateForm />

      <div className="admin-card overflow-x-auto">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Slug</th>
              <th>Products</th>
              <th>Order</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <div className="relative h-10 w-10 overflow-hidden rounded bg-sand flex-none">
                      <Image src={c.image || "/images/placeholder.svg"} alt="" fill sizes="40px" className="object-cover" />
                    </div>
                    <span className="font-medium">{c.name}</span>
                  </div>
                </td>
                <td className="text-xs font-mono">
                  <Link href={`/collections/${c.slug}`} target="_blank" className="text-maroon hover:underline">
                    /collections/{c.slug}
                  </Link>
                </td>
                <td>{c._count.products}</td>
                <td>{c.sortOrder}</td>
                <td>
                  <span className={`badge ${c.isActive ? "bg-emerald-100 text-emerald-800" : "bg-gray-200 text-gray-700"}`}>
                    {c.isActive ? "Active" : "Hidden"}
                  </span>
                </td>
                <td className="text-right">
                  <DeleteCategoryButton id={c.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
