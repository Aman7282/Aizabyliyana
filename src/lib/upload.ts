import "server-only";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import sharp, { type Metadata } from "sharp";

export const UPLOAD_DIR = path.join(process.cwd(), "storage", "uploads");
const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_FORMATS = new Set(["jpeg", "png", "webp", "avif"]);
const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

export class UploadError extends Error {}

/**
 * Securely store an uploaded image:
 *  - size + MIME checks, then real content sniffing via sharp (rejects disguised files / SVG / scripts)
 *  - re-encodes to WebP, which strips EXIF/GPS metadata and any embedded payloads
 *  - random filename: no user-controlled path components (no path traversal)
 */
export async function saveImage(file: File, maxWidth = 1800): Promise<string> {
  if (!(file instanceof File) || file.size === 0) throw new UploadError("No file provided.");
  if (file.size > MAX_BYTES) throw new UploadError("Image must be 5MB or smaller.");
  if (!ALLOWED_MIME.has(file.type)) throw new UploadError("Only JPG, PNG, WebP or AVIF images are allowed.");

  const input = Buffer.from(await file.arrayBuffer());
  let meta: Metadata;
  try {
    meta = await sharp(input, { limitInputPixels: 40_000_000 }).metadata();
  } catch {
    throw new UploadError("File is not a valid image.");
  }
  if (!meta.format || !ALLOWED_FORMATS.has(meta.format)) throw new UploadError("Unsupported image format.");

  const output = await sharp(input, { limitInputPixels: 40_000_000 })
    .rotate() // honour EXIF orientation before stripping metadata
    .resize({ width: maxWidth, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${crypto.randomBytes(16).toString("hex")}.webp`;
  await fs.writeFile(path.join(UPLOAD_DIR, name), output, { mode: 0o644 });
  return `/media/${name}`;
}

export const MEDIA_NAME_RE = /^[a-f0-9]{32}\.webp$/;

export async function deleteImage(url: string | null | undefined): Promise<void> {
  if (!url || !url.startsWith("/media/")) return;
  const name = url.slice("/media/".length);
  if (!MEDIA_NAME_RE.test(name)) return;
  const { db } = await import("@/lib/db");
  if (await db.blogPost.findFirst({ where: { OR: [{ cover: url }, { socialImage: url }, { body: { contains: url } }] }, select: { id: true } })) return;
  await fs.unlink(path.join(UPLOAD_DIR, name)).catch(() => {});
}
