import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin, MANAGERS } from "@/lib/auth";
import { db } from "@/lib/db";
import Editor from "./Editor";
import DeletePost from "./DeletePost";

export default async function BlogAdmin({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const admin = await requireAdmin({ roles: MANAGERS });
  const { edit } = await searchParams;
  if (edit) {
    const post = edit === "new" ? null : await db.blogPost.findUnique({ where: { id: edit } });
    if (!post && edit !== "new") notFound();
    return <Editor key={edit} post={post} author={admin.name} />;
  }
  const posts = await db.blogPost.findMany({
    orderBy: { updatedAt: "desc" },
    select: { id: true, title: true, slug: true, author: true, publishedAt: true, updatedAt: true },
  });
  return <section>
    <header className="flex flex-wrap gap-4 items-center mb-6">
      <h1 className="text-3xl mr-auto">Blog</h1>
      <Link className="underline" href="/blog" target="_blank">View blog ↗</Link>
      <Link className="bg-[#700000] text-white px-5 py-3 rounded uppercase tracking-widest text-sm" href="/admin/blog?edit=new">+ New article</Link>
    </header>
    {!posts.length && <p>Create your first article or save a draft.</p>}
    {posts.map(p => <div key={p.id} className="flex flex-wrap items-center gap-4 bg-white border-b p-5">
      <div className="basis-full sm:flex-1 min-w-0 break-words">
        <Link className="font-medium underline" href={"/admin/blog?edit=" + p.id}>{p.title}</Link>
        <p className="text-sm text-neutral-600">{p.author} · Updated {p.updatedAt.toLocaleDateString("en-GB")}</p>
      </div>
      {p.publishedAt ? <Link href={"/blog/" + p.slug} className="text-green-800 underline">View published</Link> : "Draft"}
      <Link href={"/admin/blog?edit=" + p.id}>Edit</Link>
      <DeletePost id={p.id} title={p.title} />
    </div>)}
  </section>;
}
