"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin, MANAGERS } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { slugify, SLUG_RE } from "@/lib/slug";
import { saveImage, deleteImage, UploadError } from "@/lib/upload";
import { site } from "@/lib/site";
import { getWebsiteMediaLibrary } from "@/lib/media-library";
import { cleanArticle, richPrefix } from "@/lib/article";

export async function uploadArticleImage(form: FormData) {
  await requireAdmin({ roles: MANAGERS });
  const file = form.get("inline");
  if (!(file instanceof File && file.size)) return { error: "Choose an image first." };
  try {
    return { url: await saveImage(file) };
  } catch (error) {
    return { error: error instanceof UploadError ? error.message : "Image upload failed." };
  }
}

export async function changeCategory(previous: string, value: string) {
  const admin = await requireAdmin({ roles: MANAGERS });
  const name = value.trim();
  if ((!previous && !name) || name.length > 191) return "Enter a category name up to 191 characters.";
  try {
    await db.$transaction(async tx => {
      if (!previous) return tx.blogCategory.create({ data: { name } });
      const where = { name: previous };
      if (name) await tx.blogCategory.update({ where, data: { name } });
      else await tx.blogCategory.delete({ where });
      await tx.blogPost.updateMany({ where: { category: previous }, data: { category: name } });
    });
  } catch {
    return "Could not save. Check for a duplicate category and refresh the list.";
  }
  await audit(admin.id, "BLOG_CATEGORY_CHANGED", "BlogCategory", previous || name, { previous, name });
  revalidatePath("/admin/blog");
  revalidatePath("/blog", "layout");
  return "";
}

export async function deletePost(id: string) {
  const admin = await requireAdmin({ roles: MANAGERS });
  const post = await db.blogPost.delete({
    where: { id },
    select: { slug: true },
  });
  await audit(admin.id, "BLOG_DELETED", "BlogPost", id, { slug: post.slug });
  revalidatePath("/admin/blog");
  revalidatePath("/blog");
  revalidatePath("/blog/" + post.slug);
  revalidatePath("/sitemap.xml");
}

export async function savePost(id: string, form: FormData) {
  const admin = await requireAdmin({ roles: MANAGERS });
  const old = id ? await db.blogPost.findUnique({ where: { id } }) : null;
  if (id && !old) return "Article no longer exists.";
  const read = (key: string) => String(form.get(key) ?? "").trim();
  const title = read("title"), author = read("author");
  if (!form.has("body")) return "Wait for the article editor to load.";
  if (read("body").length > 1000000) return "Article too long. Shorten the content before saving.";
  const { content, issue, images } = cleanArticle(read("body"));
  if (issue) return issue;
  const body = images.length || content.replace(/<[^>]+>|&nbsp;/g, "").trim() ? richPrefix + content : "";
  const description = read("description"), alt = read("alt");
  const slug = read("slug") || slugify(title).replace(/-$/, "");
  const publish = read("status") === "published";
  if (!title || title.length > 250) return "Enter a title up to 250 characters.";
  if (!SLUG_RE.test(slug) || slug.length > 80) return "Use lowercase letters, numbers and single hyphens in the slug.";
  if (publish && (!body || !author || !description)) return "Add an author, description and article before publishing.";
  if ([author, alt, read("category")].some(value => value.length > 191) || read("seoTitle").length > 250)
    return "Shorten the author, category, alt text or SEO title.";
  const canonical = read("canonical");
  if (canonical && (!URL.canParse(canonical) || !/^https?:\/\//i.test(canonical))) return "Enter an absolute HTTP or HTTPS canonical URL.";
  const schemaJson = read("schemaJson");
  if (schemaJson) {
    try {
      const schema = JSON.parse(schemaJson);
      if (!["Article", "BlogPosting", "NewsArticle"].includes(schema["@type"]) ||
          !["https://schema.org", "https://schema.org/"].includes(schema["@context"]))
        return "Use https://schema.org as @context and Article, NewsArticle or BlogPosting as @type.";
    } catch { return "Invalid schema. Paste a JSON object without script tags."; }
  }
  const existing = await db.blogPost.findUnique({ where: { slug }, select: { id: true } });
  if (existing && existing.id !== id) return "That slug is already in use.";
  const uploaded: string[] = [];
  const choices = [read("library-cover"), read("library-socialImage"), ...images].filter(Boolean);
  if (choices.length) {
    const urls = new Set((await getWebsiteMediaLibrary()).map(item => item.url));
    if (choices.some(url => !urls.has(url))) return "Select an available website image.";
  }
  async function image(key: "cover" | "socialImage") {
    const file = form.get(key);
    if (read("library-" + key)) return read("library-" + key);
    if (!(file instanceof File && file.size)) return form.has("remove-" + key) ? null : old?.[key] ?? null;
    const url = await saveImage(file);
    uploaded.push(url);
    return url;
  }
  let saved;
  try {
    const cover = await image("cover");
    if (publish && cover && !alt) throw new UploadError("Add cover image alt text before publishing.");
    const socialImage = await image("socialImage");
    const data = {
      title, slug, author, description, body, cover, alt, socialImage, schemaJson,
      category: read("category"), tags: read("tags"), caption: read("caption"),
      seoTitle: read("seoTitle"), seoDescription: read("seoDescription"),
      canonical: canonical === site.url + "/blog/" + slug ? "" : canonical,
      noIndex: form.has("noIndex"), publishedAt: publish ? old?.publishedAt ?? new Date() : null,
    };
    saved = await db.$transaction(async tx => {
      if (data.category) {
        const name = data.category;
        data.category = (await tx.blogCategory.upsert({ where: { name }, create: { name }, update: {} })).name;
      }
      return old ? tx.blogPost.update({ where: { id }, data }) : tx.blogPost.create({ data });
    });
  } catch (error) {
    await Promise.allSettled(uploaded.map(deleteImage));
    return error instanceof UploadError ? error.message : "Could not save article. Check field lengths and slug availability.";
  }
  await audit(admin.id, old ? "BLOG_UPDATED" : "BLOG_CREATED", "BlogPost", saved.id, { slug, publish });
  revalidatePath("/admin/blog");
  revalidatePath("/blog");
  revalidatePath("/blog/" + slug);
  if (old && old.slug !== slug) revalidatePath("/blog/" + old.slug);
  revalidatePath("/sitemap.xml");
  redirect("/admin/blog");
}
