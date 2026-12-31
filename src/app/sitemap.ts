import { productSlug } from "@/lib/product-seo";
import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    "",
    "/shop",
    "/blog",
    "/collections",
    "/about-us",
    "/contact",
    "/faq",
    "/size-guide",
    "/shipping-policy",
    "/returns-and-refunds",
    "/privacy-policy",
    "/terms-and-conditions",
    "/cookie-policy",
  ].map((p) => ({
    url: `${site.url}${p}`,

    changeFrequency: (p === "" || p === "/shop" ? "daily" : "monthly") as "daily" | "monthly",
    priority: p === "" ? 1 : p === "/shop" ? 0.9 : 0.6,
  }));

  try {
    const [posts, categories, products] = await Promise.all([
      db.blogPost.findMany({
        where: { publishedAt: { not: null }, noIndex: false, canonical: "" },
        select: { slug: true, updatedAt: true },
      }).catch((error) => {
        console.error("Could not include blog posts in sitemap", error);
        return [];
      }),
      db.category.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
      db.product.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
    ]);

    return [
      ...staticRoutes,
      ...posts.map((post) => ({ url: site.url + "/blog/" + post.slug, lastModified: post.updatedAt })),
      ...categories.map((c) => ({
        url: `${site.url}/collections/${c.slug}`,
        lastModified: c.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.85,
      })),
      ...products.map((p) => ({
        url: `${site.url}/products/${productSlug(p.slug)}`,
        lastModified: p.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
    ];
  } catch {
    return staticRoutes;
  }
}
