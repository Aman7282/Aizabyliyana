import Link from "next/link";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Blog", alternates: { canonical: "/blog" } };

export default async function Blog() {
  const posts = await db.blogPost.findMany({
    where: { publishedAt: { not: null } }, orderBy: { publishedAt: "desc" },
    select: { title: true, slug: true, description: true, category: true, cover: true, alt: true, publishedAt: true },
  });
  return <section className="mx-auto max-w-6xl px-6 py-16">
    <h1 className="text-center text-5xl mb-12">Blog</h1>
    {!posts.length && <p className="text-center">Our first story is coming soon.</p>}
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-10">
      {posts.map(p => <Link key={p.slug} href={"/blog/" + p.slug} className="space-y-3 group">
        {p.cover && <img src={p.cover} alt={p.alt} className="aspect-[4/5] w-full object-cover"/>}
        <p className="text-xs uppercase tracking-widest">{p.category} {p.publishedAt?.toLocaleDateString("en-GB")}</p>
        <h2 className="text-3xl group-hover:underline">{p.title}</h2>
        <p className="line-clamp-3">{p.description}</p>
      </Link>)}
    </div>
  </section>;
}
