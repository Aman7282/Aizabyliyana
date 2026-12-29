"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import type { BlogPost } from "@/generated/prisma/client";
import { savePost } from "./actions";
import ImageField from "./ImageField";
import type { MediaLibraryItem } from "@/lib/media-library";

export default function Editor({ post, author, categories, library }: {
  post: BlogPost | null; author: string; categories: string[]; library: MediaLibraryItem[];
}) {
  const [schema, setSchema] = useState(post?.schemaJson ?? "");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const style = "block mt-1 rounded border border-neutral-300 bg-white p-3 w-full text-base";
  const panel = "rounded-lg bg-white p-6 space-y-4 shadow-sm";
  function field(name: keyof BlogPost, label: string, rows = 0, maxLength = 191) {
    const props = { name, className: style, maxLength,
      defaultValue: String(post?.[name] ?? (name === "author" ? author : "")) };
    return <label className="block">{label}
      {rows ? <textarea {...props} rows={rows}/> :
        <input {...props} required={name === "title"} type={name === "canonical" ? "url" : "text"}/>}
    </label>;
  }
  function upload(name: "cover" | "socialImage", label: string) {
    return <ImageField name={name} label={label} initial={post?.[name]} library={library}/>;
  }
  return <form className="max-w-4xl mx-auto space-y-5 text-sm" onSubmit={event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    start(async () => setError(await savePost(post?.id ?? "", form)));
  }}>
    <Link href="/admin/blog">← All articles</Link>
    <h1 className="text-3xl">{post ? "Edit article" : "New article"}</h1>
    <section className={panel}>
      {field("title", "Article title *", 0, 250)}
      {field("slug", "URL slug · leave blank to generate from title", 0, 80)}
      <div className="grid sm:grid-cols-2 gap-4">
        {field("author","Author")}
        <label>Blog category
          <input className={style} name="category" list="blog-categories" maxLength={191}
            defaultValue={post?.category} placeholder="Choose or type a new category"/>
          <datalist id="blog-categories">{categories.map(c => <option key={c} value={c}/>)}</datalist>
        </label>
      </div>
      {field("tags","Tags and keywords · comma separated", 0, 1000)}
      {field("description","Short description for the blog listing", 3, 1500)}
      {field("body","Article · separate paragraphs with blank lines and start section headings with ## followed by a space", 16, 200000)}
    </section>
    <section className={panel}>
      <h2 className="text-xl">Images</h2>
      <p>JPEG, PNG or WebP up to 5 MB each. Upload a new file to replace an image.</p>
      {upload("cover","Featured image")}
      {field("alt","Featured image alt text")}
      {field("caption","Image caption", 2, 1000)}
      {upload("socialImage","Social sharing image · defaults to featured image")}
    </section>
    <section className={panel}>
      <h2 className="text-xl">Search and social sharing</h2>
      <p>Leave blank to use the article title, short description and public URL.</p>
      {field("seoTitle","SEO title", 0, 250)}
      {field("seoDescription","Meta description", 3, 1000)}
      {field("canonical","Canonical URL", 0, 2048)}
      <label><input type="checkbox" name="noIndex" defaultChecked={post?.noIndex}/> Exclude from search engines and sitemap</label>
    </section>
    <section className={panel}>
      <h2 className="text-xl">Article schema</h2>
      <p>BlogPosting JSON-LD is generated automatically. Paste or upload a complete Article, NewsArticle or BlogPosting object to override it.</p>
      <input type="file" aria-label="Upload JSON-LD" accept=".json,.jsonld" onChange={async e => {
        const file = e.target.files?.[0];
        if (file) setSchema(await file.text());
      }}/>
      <textarea aria-label="Custom JSON-LD" className={style + " font-mono"} rows={7} name="schemaJson" value={schema} onChange={e => setSchema(e.target.value)}/>
    </section>
    <div className={panel}>
      <label>Visibility<select name="status" className={style} defaultValue={post?.publishedAt ? "published" : "draft"}>
        <option value="draft">Draft · hidden from visitors</option>
        <option value="published">Published · visible to everyone</option>
      </select></label>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <button disabled={pending} className="rounded bg-black px-6 py-3 text-white">{pending ? "Saving…" : "Save article"}</button>
    </div>
  </form>;
}
