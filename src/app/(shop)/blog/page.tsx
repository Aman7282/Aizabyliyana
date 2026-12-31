import Link from "next/link";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pakistani Wedding Outfits & Styling Guides",
  description: "Explore mehndi outfit ideas, wedding guest looks and practical advice on ordering custom Pakistani dresses in the UK.",
  keywords: ["Pakistani wedding guest outfits UK", "mehndi outfit ideas", "custom dress guides"],
  alternates: { canonical: "/blog" } };

export default async function Blog({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const posts = await db.blogPost.findMany({
    where: { publishedAt: { not: null } }, orderBy: { publishedAt: "desc" },
    select: { title: true, slug: true, description: true, category: true, cover: true, alt: true, publishedAt: true },
  });
  const names = [...new Set(posts.map(p => p.category).filter(Boolean))].sort();
  const active = category && names.includes(category) ? category : "";
  return <section className="mx-auto max-w-6xl px-6 py-16">
    <h1 className="text-center text-5xl mb-12">Blog</h1>
    {!posts.length && <p className="text-center">Our first story is coming soon.</p>}
    {!!names.length && <nav aria-label="Blog categories" className="flex flex-wrap gap-2 justify-center mb-8">
      {["", ...names].map(name => <Link key={name} aria-current={active === name ? "page" : undefined}
        className="rounded-full border px-4 py-2 aria-[current=page]:bg-[#361123] aria-[current=page]:text-white"
        href={name ? "/blog?category=" + encodeURIComponent(name) : "/blog"}>{name || "All articles"}</Link>)}
    </nav>}
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-10">
      {posts.filter(p => !active || p.category === active).map(p => <Link key={p.slug} href={"/blog/" + p.slug} className="space-y-3 group">
        {p.cover && <img src={p.cover} alt={p.alt} className="aspect-[4/5] w-full object-cover"/>}
        <p className="text-xs uppercase tracking-widest">{p.category} {p.publishedAt?.toLocaleDateString("en-GB")}</p>
        <h2 className="text-3xl group-hover:underline">{p.title}</h2>
        <p className="line-clamp-3">{p.description}</p>
      </Link>)}
    </div>
  </section>;
}
