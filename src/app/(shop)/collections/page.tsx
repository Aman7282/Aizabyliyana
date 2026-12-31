import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/shop/Breadcrumbs";
import { db } from "@/lib/db";

export const metadata: Metadata = {
  title: "Collections — Pure Silk & Pure Sheesha Silk",
  description: "Explore Aiza by Liyaana collections crafted from luxury pure silk and pure sheesha silk.",
  keywords: ["Pakistani formal wear collections", "pure silk suits UK", "sheesha silk outfits"],
  alternates: { canonical: "/collections" },
};

export const dynamic = "force-dynamic";

export default async function CollectionsPage() {
  const categories = await db.category.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: { where: { isActive: true } } } } },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 md:px-8 space-y-10">
      <Breadcrumbs items={[{ name: "Collections", href: "/collections" }]} />
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <p className="eyebrow">Signature Fabrics</p>
        <h1 className="font-display text-4xl md:text-5xl">Our Collections</h1>
        <p className="text-sm text-muted">Each collection showcases handcrafted embellishments tailored for effortless grace.</p>
      </div>
      <div className="grid gap-8 md:grid-cols-2">
        {categories.map((c) => (
          <Link key={c.id} href={`/collections/${c.slug}`} className="group block overflow-hidden rounded-lg border border-sand bg-ivory">
            <div className="relative aspect-[4/3] bg-sand overflow-hidden">
              <Image src={c.image || "/images/placeholder.svg"} alt={c.name} fill className="object-cover object-top transition duration-700 group-hover:scale-105" />
            </div>
            <div className="p-8 text-center">
              <p className="eyebrow">{c._count.products} Designs</p>
              <h2 className="font-display text-3xl mt-1 group-hover:text-maroon">{c.name}</h2>
              {c.description && <p className="text-sm text-muted mt-3 max-w-md mx-auto">{c.description}</p>}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
