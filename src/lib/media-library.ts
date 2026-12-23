import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { db } from "@/lib/db";
import { MEDIA_NAME_RE, UPLOAD_DIR } from "@/lib/upload";

export type MediaLibraryItem = {
  url: string;
  label: string;
};

const CATALOG_IMAGE_RE = /^\/images\/catalog\/[a-z0-9-]+\.(webp|png|jpg|jpeg)$/i;
const PUBLIC_EDITORIAL_RE = /^\/images\/(hero-[a-z0-9-]+|brand-[a-z0-9-]+)\.(webp|png|jpg|jpeg)$/i;

/** Strict allow-list validation for any URL chosen from the Website Media Library. */
export function isValidLibraryImageUrl(url: string): boolean {
  if (!url || url.length > 300) return false;
  if (url.startsWith("/media/")) {
    return MEDIA_NAME_RE.test(url.slice("/media/".length));
  }
  return CATALOG_IMAGE_RE.test(url) || PUBLIC_EDITORIAL_RE.test(url);
}

/** Collects all available Website Gallery images (uploaded /media/*, /images/catalog/*, and DB images). */
export async function getWebsiteMediaLibrary(): Promise<MediaLibraryItem[]> {
  const map = new Map<string, string>();

  // 1. Existing uploaded images in storage/uploads
  try {
    const uploaded = await fs.readdir(UPLOAD_DIR);
    for (const f of uploaded) {
      if (MEDIA_NAME_RE.test(f)) {
        map.set(`/media/${f}`, `Uploaded (${f.slice(0, 8)})`);
      }
    }
  } catch {
    // UPLOAD_DIR may not exist yet
  }

  // 2. Database ProductImage & Category images (gives friendly product labels!)
  try {
    const [prodImgs, cats] = await Promise.all([
      db.productImage.findMany({
        orderBy: { sortOrder: "asc" },
        select: { url: true, alt: true, product: { select: { name: true } } },
      }),
      db.category.findMany({
        where: { image: { not: null } },
        select: { name: true, image: true },
      }),
    ]);
    for (const img of prodImgs) {
      if (isValidLibraryImageUrl(img.url)) {
        map.set(img.url, img.alt || img.product.name);
      }
    }
    for (const c of cats) {
      if (c.image && isValidLibraryImageUrl(c.image) && !map.has(c.image)) {
        map.set(c.image, `${c.name} Cover`);
      }
    }
  } catch {
    // Ignore DB errors during static inspection
  }

  // 3. Bundled public/images/catalog/*.webp & editorial banners
  try {
    const catalogDir = path.join(process.cwd(), "public", "images", "catalog");
    const catalogFiles = await fs.readdir(catalogDir);
    for (const f of catalogFiles.sort()) {
      const url = `/images/catalog/${f}`;
      if (isValidLibraryImageUrl(url) && !map.has(url)) {
        map.set(url, f.replace(/\.\w+$/, "").replace(/-/g, " "));
      }
    }
  } catch {
    // ignore
  }

  try {
    const pubDir = path.join(process.cwd(), "public", "images");
    const pubFiles = await fs.readdir(pubDir);
    for (const f of pubFiles.sort()) {
      const url = `/images/${f}`;
      if (PUBLIC_EDITORIAL_RE.test(url) && !map.has(url)) {
        map.set(url, f.replace(/\.\w+$/, "").replace(/-/g, " "));
      }
    }
  } catch {
    // ignore
  }

  return Array.from(map.entries()).map(([url, label]) => ({ url, label }));
}
