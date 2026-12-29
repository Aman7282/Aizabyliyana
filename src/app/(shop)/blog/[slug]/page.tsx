import { cache } from "react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { site } from "@/lib/site";
import { articleHtml } from "@/lib/article";
import styles from "@/app/article.module.css";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

const article = cache(async (slug: string) => {
  const p = await db.blogPost.findUnique({ where: { slug, publishedAt: { not: null } } });
  if (!p?.publishedAt || p.slug !== slug) notFound();
  return {
    ...p, published: p.publishedAt.toISOString(), modified: p.updatedAt.toISOString(),
    url: p.canonical || site.url + "/blog/" + slug,
    keywords: p.tags.split(",").map(s => s.trim()).filter(Boolean),
  };
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await article((await params).slug);
  const title = p.seoTitle || p.title;
  const description = p.seoDescription || p.description;
  const images = [site.url + (p.socialImage || p.cover || "/images/aiza-social.png")];
  return {
    title: p.seoTitle ? { absolute: title } : title, description, keywords: p.keywords,
    authors: [{ name: p.author }], alternates: { canonical: p.url },
    robots: { index: !p.noIndex, follow: true },
    openGraph: {
      type: "article", title, description, images, url: p.url, siteName: site.name,
      publishedTime: p.published, modifiedTime: p.modified, authors: [p.author],
      section: p.category, tags: p.keywords,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function Article({ params }: Props) {
  const p = await article((await params).slug);
  const schema = p.schemaJson || JSON.stringify({
    "@context": "https://schema.org", "@type": "BlogPosting",
    headline: p.title, description: p.description, mainEntityOfPage: p.url,
    image: p.cover ? site.url + p.cover : undefined,
    author: { "@type": p.author === "Aiza’s Studio by ZS" ? "Organization" : "Person", name: p.author },
    publisher: { "@type": "Organization", name: "Aiza’s Studio by ZS", url: site.url, logo: site.url + "/images/aiza-studio.svg" },
    inLanguage: "en-GB", url: p.url,
    datePublished: p.published, dateModified: p.modified,
    articleSection: p.category || undefined, keywords: p.keywords,
  });
  return <article className="mx-auto max-w-3xl py-16 px-6 space-y-6 break-words">
    <script type="application/ld+json" nonce={(await headers()).get("x-nonce") ?? undefined}
      dangerouslySetInnerHTML={{ __html: schema.replace(/</g, "\\u003c") }}/>
    <Link href="/blog" className="uppercase tracking-widest text-xs">← Blog {p.category && " / " + p.category}</Link>
    <h1 className="text-4xl md:text-6xl">{p.title}</h1>
    <p className="text-sm">By {p.author} · <time dateTime={p.published}>{new Date(p.published).toLocaleDateString("en-GB", { dateStyle: "long" })}</time></p>
    <p className="text-xl leading-relaxed">{p.description}</p>
    {p.cover && <figure>
      <img src={p.cover} alt={p.alt} className="w-full"/>
      {p.caption && <figcaption className="mt-2 text-sm text-center">{p.caption}</figcaption>}
    </figure>}
    <div className={styles.body} dangerouslySetInnerHTML={{ __html: articleHtml(p.body) }}/>
  </article>;
}
