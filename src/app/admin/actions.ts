"use server";

import { SIZES } from "@/lib/site";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { OrderStatus, PaymentStatus, Prisma, Role } from "@/generated/prisma/client";
import { audit } from "@/lib/audit";
import { MANAGERS, createSession, destroyAllSessions, destroySession, requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { isValidLibraryImageUrl } from "@/lib/media-library";
import { poundsToPence } from "@/lib/money";
import { restock } from "@/lib/orders";
import { decrypt, encrypt } from "@/lib/security/crypto";
import { getClientIp } from "@/lib/security/ip";
import { hashPassword, passwordPolicyError, verifyPassword } from "@/lib/security/password";
import { countRecent, rateLimit, recordHit } from "@/lib/security/rate-limit";
import { generateTotpSecret, totpQrDataUrl, verifyTotp } from "@/lib/security/totp";
import { SLUG_RE, slugify } from "@/lib/slug";
import { stringifySizes } from "@/lib/sizes";
import { UploadError, deleteImage, saveImage } from "@/lib/upload";

export type ActionState = { ok?: boolean; error?: string; message?: string; needs2fa?: boolean };

const MAX_FAILED = 5;
const LOCK_MS = 15 * 60_000;
const isProd = process.env.NODE_ENV === "production";
const PREAUTH_COOKIE = isProd ? "__Host-aiza_pre2fa" : "aiza_pre2fa";

// ---------------------------------------------------------------------------
// Authentication
// ---------------------------------------------------------------------------

export async function loginAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const ip = await getClientIp();
  const email = String(fd.get("email") || "").trim().toLowerCase().slice(0, 254);
  const password = String(fd.get("password") || "");
  const totpCode = String(fd.get("totp") || "").trim();

  if (!(await rateLimit(`login:ip:${ip}`, 15, 15 * 60_000))) {
    return { error: "Too many login attempts from this IP. Please try again in 15 minutes." };
  }
  if (!email || !password) return { error: "Enter your email and password." };

  const user = await db.adminUser.findUnique({ where: { email } });
  if (user && user.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
    await audit(user.id, "LOGIN_LOCKED", "AdminUser", user.id);
    return { error: "Account temporarily locked due to failed attempts. Try again later." };
  }

  const validPw = await verifyPassword(password, user?.passwordHash);
  if (!user || !user.isActive || !validPw) {
    if (user) {
      const fails = user.failedLogins + 1;
      await db.adminUser.update({
        where: { id: user.id },
        data: {
          failedLogins: fails >= MAX_FAILED ? 0 : fails,
          lockedUntil: fails >= MAX_FAILED ? new Date(Date.now() + LOCK_MS) : null,
        },
      });
      await audit(user.id, fails >= MAX_FAILED ? "ACCOUNT_LOCKED" : "LOGIN_FAILED", "AdminUser", user.id);
    } else {
      await audit(null, "LOGIN_FAILED_UNKNOWN", "AdminUser", undefined, { email });
    }
    return { error: "Invalid email or password." };
  }

  if (user.totpEnabled && user.totpSecret) {
    if (!totpCode) {
      // Short-lived signed token so the user only needs to type their 6-digit code
      const jar = await cookies();
      jar.set(PREAUTH_COOKIE, encrypt(JSON.stringify({ uid: user.id, exp: Date.now() + 5 * 60_000 })), {
        httpOnly: true,
        secure: isProd,
        sameSite: "strict",
        path: "/",
        maxAge: 300,
      });
      return { needs2fa: true };
    }
    if ((await countRecent(`totp:${user.id}`, 5 * 60_000)) >= 5) {
      return { needs2fa: true, error: "Too many 2FA attempts. Wait 5 minutes." };
    }
    const secret = decrypt(user.totpSecret);
    if (!verifyTotp(totpCode, secret)) {
      await recordHit(`totp:${user.id}`);
      await audit(user.id, "LOGIN_2FA_FAILED", "AdminUser", user.id);
      return { needs2fa: true, error: "Invalid authentication code." };
    }
  }

  await finishLogin(user.id, ip);
  redirect("/admin");
}

export async function verify2faLoginAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const code = String(fd.get("totp") || "").trim();
  const jar = await cookies();
  const raw = jar.get(PREAUTH_COOKIE)?.value;
  if (!raw) return { error: "Your login session expired. Please sign in again." };

  let data: { uid: string; exp: number };
  try {
    data = JSON.parse(decrypt(raw));
  } catch {
    jar.delete(PREAUTH_COOKIE);
    return { error: "Invalid login session. Please sign in again." };
  }
  if (Date.now() > data.exp) {
    jar.delete(PREAUTH_COOKIE);
    return { error: "Your login session expired. Please sign in again." };
  }

  const user = await db.adminUser.findUnique({ where: { id: data.uid } });
  if (!user || !user.isActive || !user.totpEnabled || !user.totpSecret) {
    jar.delete(PREAUTH_COOKIE);
    return { error: "Unable to verify account." };
  }

  if ((await countRecent(`totp:${user.id}`, 5 * 60_000)) >= 5) {
    return { needs2fa: true, error: "Too many 2FA attempts. Wait 5 minutes." };
  }

  if (!verifyTotp(code, decrypt(user.totpSecret))) {
    await recordHit(`totp:${user.id}`);
    await audit(user.id, "LOGIN_2FA_FAILED", "AdminUser", user.id);
    return { needs2fa: true, error: "Invalid 6-digit code. Try again." };
  }

  jar.delete(PREAUTH_COOKIE);
  await finishLogin(user.id, await getClientIp());
  redirect("/admin");
}

async function finishLogin(userId: string, ip: string) {
  await db.adminUser.update({
    where: { id: userId },
    data: { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date(), lastLoginIp: ip },
  });
  await createSession(userId);
  await audit(userId, "LOGIN_SUCCESS", "AdminUser", userId);
}

export async function logoutAction() {
  const admin = await requireAdmin({ allowWithout2fa: true });
  await audit(admin.id, "LOGOUT", "AdminUser", admin.id);
  await destroySession();
  redirect("/admin/login");
}

// ---------------------------------------------------------------------------
// Account & 2FA
// ---------------------------------------------------------------------------

export async function begin2faSetup(): Promise<{ qr: string; secret: string }> {
  const admin = await requireAdmin({ allowWithout2fa: true });
  const secret = generateTotpSecret();
  await db.adminUser.update({
    where: { id: admin.id },
    data: { totpSecret: encrypt(secret), totpEnabled: false },
  });
  const qr = await totpQrDataUrl(admin.email, secret);
  return { qr, secret };
}

export async function confirm2faAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const admin = await requireAdmin({ allowWithout2fa: true });
  const code = String(fd.get("code") || "").trim();
  const user = await db.adminUser.findUnique({ where: { id: admin.id } });
  if (!user?.totpSecret) return { error: "Start 2FA setup first." };

  if (!verifyTotp(code, decrypt(user.totpSecret))) {
    return { error: "Code did not match. Check your authenticator app clock and try again." };
  }
  await db.adminUser.update({ where: { id: admin.id }, data: { totpEnabled: true } });
  await audit(admin.id, "2FA_ENABLED", "AdminUser", admin.id);
  revalidatePath("/admin");
  revalidatePath("/admin/account");
  return { ok: true, message: "Two-factor authentication is now enabled." };
}

export async function changePasswordAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const admin = await requireAdmin({ allowWithout2fa: true });
  const current = String(fd.get("currentPassword") || "");
  const next = String(fd.get("newPassword") || "");
  const confirm = String(fd.get("confirmPassword") || "");

  if (next !== confirm) return { error: "New passwords do not match." };
  const err = passwordPolicyError(next, admin.email);
  if (err) return { error: err };

  const user = await db.adminUser.findUnique({ where: { id: admin.id } });
  if (!user || !(await verifyPassword(current, user.passwordHash))) {
    await audit(admin.id, "PASSWORD_CHANGE_FAILED", "AdminUser", admin.id);
    return { error: "Current password is incorrect." };
  }

  await db.adminUser.update({
    where: { id: admin.id },
    data: { passwordHash: await hashPassword(next), passwordChangedAt: new Date() },
  });
  await destroyAllSessions(admin.id);
  await createSession(admin.id);
  await audit(admin.id, "PASSWORD_CHANGED", "AdminUser", admin.id);
  return { ok: true, message: "Password updated. All other sessions have been signed out." };
}

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------

const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(80).regex(SLUG_RE, "Use lowercase letters, numbers and hyphens only"),
  description: z.string().trim().max(1000).optional(),
  metaTitle: z.string().trim().max(120).optional(),
  metaDescription: z.string().trim().max(300).optional(),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export async function saveCategoryAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const admin = await requireAdmin({ roles: MANAGERS });
  const id = String(fd.get("id") || "").trim();
  const rawName = String(fd.get("name") || "").trim();
  const rawSlug = String(fd.get("slug") || "").trim() || slugify(rawName);

  const parsed = categorySchema.safeParse({
    name: rawName,
    slug: rawSlug,
    description: String(fd.get("description") || "") || undefined,
    metaTitle: String(fd.get("metaTitle") || "") || undefined,
    metaDescription: String(fd.get("metaDescription") || "") || undefined,
    sortOrder: fd.get("sortOrder") || 0,
    isActive: fd.get("isActive") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || "Invalid category data." };

  let imageUrl: string | undefined;
  const file = fd.get("image");
  if (file instanceof File && file.size > 0) {
    try {
      imageUrl = await saveImage(file, 1400);
    } catch (e) {
      return { error: e instanceof UploadError ? e.message : "Image upload failed." };
    }
  }

  try {
    if (id) {
      const existing = await db.category.findUnique({ where: { id } });
      if (!existing) return { error: "Category not found." };
      const updated = await db.category.update({
        where: { id },
        data: { ...parsed.data, ...(imageUrl ? { image: imageUrl } : {}) },
      });
      if (imageUrl && existing.image) await deleteImage(existing.image);
      await audit(admin.id, "CATEGORY_UPDATED", "Category", updated.id, { name: updated.name });
    } else {
      const created = await db.category.create({
        data: { ...parsed.data, image: imageUrl || null },
      });
      await audit(admin.id, "CATEGORY_CREATED", "Category", created.id, { name: created.name });
    }
  } catch {
    return { error: "Could not save category. Make sure the slug is unique." };
  }

  revalidatePath("/");
  revalidatePath("/collections");
  revalidatePath("/admin/categories");
  return { ok: true, message: id ? "Category updated." : "Category created." };
}

export async function deleteCategoryAction(id: string): Promise<ActionState> {
  const admin = await requireAdmin({ roles: MANAGERS });
  const count = await db.product.count({ where: { categoryId: id } });
  if (count > 0) return { error: `Move or delete the ${count} product(s) in this category first.` };
  const cat = await db.category.delete({ where: { id } }).catch(() => null);
  if (!cat) return { error: "Category not found." };
  await deleteImage(cat.image);
  await audit(admin.id, "CATEGORY_DELETED", "Category", id, { name: cat.name });
  revalidatePath("/");
  revalidatePath("/collections");
  revalidatePath("/admin/categories");
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------

const safeUrl = z
  .string()
  .trim()
  .max(300)
  .refine((v) => !v || /^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(v), "Only https:// YouTube URLs are allowed")
  .optional();

const faqEntrySchema = z.object({
  q: z.string().trim().min(3, "FAQ question must be at least 3 characters").max(250),
  a: z.string().trim().min(5, "FAQ answer must be at least 5 characters").max(2000),
});

const productSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(120).regex(SLUG_RE, "Use lowercase letters, numbers and hyphens only"),
  sku: z.string().trim().min(2).max(40),
  categoryId: z.string().min(1),
  shortDescription: z.string().trim().max(500).optional(),
  description: z.string().trim().max(5000).optional(),
  fabric: z.string().trim().max(120).optional(),
  color: z.string().trim().max(120).optional(),
  workType: z.string().trim().max(200).optional(),
  careInstructions: z.string().trim().max(1000).optional(),
  videoUrl: safeUrl,
  stock: z.coerce.number().int().min(0).max(10000),
  sizes: z.array(z.string().max(20)).max(20),
  allowCustomStitching: z.boolean(),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
  metaTitle: z.string().trim().max(120).optional(),
  metaDescription: z.string().trim().max(300).optional(),
  faqs: z.array(faqEntrySchema).max(20).optional(),
});

export async function saveProductAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const admin = await requireAdmin({ roles: MANAGERS });
  const id = String(fd.get("id") || "").trim();
  const rawName = String(fd.get("name") || "").trim();
  const rawSlug = String(fd.get("slug") || "").trim() || slugify(rawName);

  const pricePence = poundsToPence(String(fd.get("price") || ""));
  if (pricePence === null || pricePence <= 0) return { error: "Enter a valid price in GBP (e.g. 149.99)." };
  const compareRaw = String(fd.get("compareAt") || "").trim();
  const compareAtPence = compareRaw ? poundsToPence(compareRaw) : null;
  if (compareRaw && compareAtPence === null) return { error: "Enter a valid compare-at price." };
  const stitchRaw = String(fd.get("stitchingFee") || "").trim();
  const stitchingFeePence = stitchRaw ? poundsToPence(stitchRaw) : 0;
  if (stitchingFeePence === null) return { error: "Enter a valid custom stitching fee." };

  // A custom-only design has no ready-to-ship sizes.
  const mode = fd.get("mode");
  if (mode !== "custom" && mode !== "ready" && mode !== "both") return { error: "Select an order option." };
  const sizes = mode === "custom" ? [] : fd.getAll("sizes").map(String);
  if (mode !== "custom" && (!sizes.length || sizes.some(size => !SIZES.some(s => s === size)))) {
    return { error: "Choose at least one valid ready-to-ship size." };
  }

  // Parse custom admin FAQs (parallel faqQuestion[] + faqAnswer[] fields, ignoring blank rows)
  const rawQs = fd.getAll("faqQuestion").map((v) => String(v || "").trim());
  const rawAs = fd.getAll("faqAnswer").map((v) => String(v || "").trim());
  const rawFaqs: { q: string; a: string }[] = [];
  for (let i = 0; i < Math.max(rawQs.length, rawAs.length); i++) {
    const q = rawQs[i] || "";
    const a = rawAs[i] || "";
    if (!q && !a) continue;
    rawFaqs.push({ q, a });
  }

  const parsed = productSchema.safeParse({
    name: rawName,
    slug: rawSlug,
    sku: String(fd.get("sku") || "").trim().toUpperCase(),
    categoryId: String(fd.get("categoryId") || ""),
    shortDescription: String(fd.get("shortDescription") || "") || undefined,
    description: String(fd.get("description") || "") || undefined,
    fabric: String(fd.get("fabric") || "") || undefined,
    color: String(fd.get("color") || "") || undefined,
    workType: String(fd.get("workType") || "") || undefined,
    careInstructions: String(fd.get("careInstructions") || "") || undefined,
    videoUrl: String(fd.get("videoUrl") || "") || undefined,
    stock: fd.get("stock") || 0,
    sizes,
    allowCustomStitching: mode !== "ready",
    isActive: fd.get("isActive") === "on",
    isFeatured: fd.get("isFeatured") === "on",
    metaTitle: String(fd.get("metaTitle") || "") || undefined,
    metaDescription: String(fd.get("metaDescription") || "") || undefined,
    faqs: rawFaqs,
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || "Invalid product data." };

  // 1) Main Image: either newly uploaded file OR chosen from Website Gallery
  let newMainUrl: string | null = null;
  const newlyUploadedFiles: string[] = [];

  const mainFile = fd.get("mainImageFile");
  const mainGalleryUrl = String(fd.get("mainGalleryUrl") || "").trim();
  if (mainFile instanceof File && mainFile.size > 0) {
    try {
      newMainUrl = await saveImage(mainFile, 1600);
      newlyUploadedFiles.push(newMainUrl);
    } catch (e) {
      return { error: e instanceof UploadError ? e.message : "Main image upload failed." };
    }
  } else if (mainGalleryUrl) {
    if (!isValidLibraryImageUrl(mainGalleryUrl)) return { error: "Invalid main image selected from gallery." };
    newMainUrl = mainGalleryUrl;
  }

  // 2) Gallery Images: newly uploaded files + any URLs picked from Website Gallery
  const galleryFiles = [
    ...fd.getAll("galleryFiles"),
    ...fd.getAll("images"), // backwards-compatible fallback
  ].filter((f): f is File => f instanceof File && f.size > 0);

  if (galleryFiles.length > 10) {
    await Promise.all(newlyUploadedFiles.map(deleteImage));
    return { error: "Upload up to 10 gallery images at a time." };
  }

  const extraGalleryUrls: string[] = [];
  for (const file of galleryFiles) {
    try {
      const saved = await saveImage(file, 1600);
      newlyUploadedFiles.push(saved);
      extraGalleryUrls.push(saved);
    } catch (e) {
      await Promise.all(newlyUploadedFiles.map(deleteImage));
      return { error: e instanceof UploadError ? e.message : "Gallery image upload failed." };
    }
  }

  const pickedGalleryUrls = fd
    .getAll("galleryLibraryUrls")
    .map((u) => String(u || "").trim())
    .filter(Boolean);
  for (const url of pickedGalleryUrls) {
    if (!isValidLibraryImageUrl(url)) {
      await Promise.all(newlyUploadedFiles.map(deleteImage));
      return { error: "Invalid gallery image selected from website library." };
    }
    if (!extraGalleryUrls.includes(url)) extraGalleryUrls.push(url);
  }

  let productId = id;
  try {
    const { faqs: parsedFaqs, sizes: parsedSizes, ...restFields } = parsed.data;
    const data = {
      ...restFields,
      sizes: stringifySizes(parsedSizes),
      faqs: parsedFaqs && parsedFaqs.length > 0 ? (parsedFaqs as Prisma.InputJsonValue) : Prisma.JsonNull,
      pricePence,
      compareAtPence,
      stitchingFeePence,
    };

    if (id) {
      const updated = await db.product.update({ where: { id }, data });
      productId = updated.id;

      if (newMainUrl || extraGalleryUrls.length > 0) {
        const currentImgs = await db.productImage.findMany({
          where: { productId },
          orderBy: { sortOrder: "asc" },
        });
        let orderedUrls = currentImgs.map((i) => i.url);

        if (newMainUrl) {
          orderedUrls = [newMainUrl, ...orderedUrls.filter((u) => u !== newMainUrl)];
        }
        for (const gUrl of extraGalleryUrls) {
          if (!orderedUrls.includes(gUrl)) orderedUrls.push(gUrl);
        }

        await db.$transaction([
          db.productImage.deleteMany({ where: { productId } }),
          db.productImage.createMany({
            data: orderedUrls.map((url, idx) => ({
              productId,
              url,
              alt: idx === 0 ? `${updated.name} — main image` : `${updated.name} — view ${idx + 1}`,
              sortOrder: idx,
            })),
          }),
        ]);
      }

      await audit(admin.id, "PRODUCT_UPDATED", "Product", productId, { name: updated.name, pricePence });
    } else {
      const allOrdered: string[] = [];
      if (newMainUrl) allOrdered.push(newMainUrl);
      for (const gUrl of extraGalleryUrls) {
        if (!allOrdered.includes(gUrl)) allOrdered.push(gUrl);
      }

      const created = await db.product.create({
        data: {
          ...data,
          images: {
            create: allOrdered.map((url, idx) => ({
              url,
              alt: idx === 0 ? `${restFields.name} — main image` : `${restFields.name} — view ${idx + 1}`,
              sortOrder: idx,
            })),
          },
        },
      });
      productId = created.id;
      await audit(admin.id, "PRODUCT_CREATED", "Product", productId, { name: created.name, pricePence });
    }
  } catch {
    await Promise.all(newlyUploadedFiles.map(deleteImage));
    return { error: "Could not save product. Make sure the slug and SKU are unique." };
  }

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/collections");
  revalidatePath(`/products/${parsed.data.slug}`);
  revalidatePath("/admin/products");
  redirect(`/admin/products/${productId}?saved=1`);
}

export async function setMainProductImageAction(imageId: string, productId: string): Promise<void> {
  const admin = await requireAdmin({ roles: MANAGERS });
  const imgs = await db.productImage.findMany({
    where: { productId },
    orderBy: { sortOrder: "asc" },
  });
  const target = imgs.find((i) => i.id === imageId);
  if (!target) return;

  const reordered = [target, ...imgs.filter((i) => i.id !== imageId)];
  await db.$transaction(
    reordered.map((img, idx) =>
      db.productImage.update({
        where: { id: img.id },
        data: { sortOrder: idx },
      }),
    ),
  );
  await audit(admin.id, "PRODUCT_MAIN_IMAGE_SET", "Product", productId, { imageId });
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath(`/admin/products/${productId}`);
}

export async function deleteProductImageAction(imageId: string, productId: string): Promise<void> {
  const admin = await requireAdmin({ roles: MANAGERS });
  const img = await db.productImage.delete({ where: { id: imageId } }).catch(() => null);
  if (img) {
    // Only delete underlying /media/* file if no other product or category references it
    const [otherProdRefs, otherCatRefs] = await Promise.all([
      db.productImage.count({ where: { url: img.url } }),
      db.category.count({ where: { image: img.url } }),
    ]);
    if (otherProdRefs === 0 && otherCatRefs === 0) {
      await deleteImage(img.url);
    }
    await audit(admin.id, "PRODUCT_IMAGE_DELETED", "Product", productId, { imageId });
  }
  revalidatePath(`/admin/products/${productId}`);
}

export async function deleteProductAction(id: string): Promise<ActionState> {
  const admin = await requireAdmin({ roles: MANAGERS });
  const product = await db.product.findUnique({ where: { id }, include: { images: true } });
  if (!product) return { error: "Product not found." };
  await db.product.delete({ where: { id } });
  for (const img of product.images) {
    const [otherProdRefs, otherCatRefs] = await Promise.all([
      db.productImage.count({ where: { url: img.url } }),
      db.category.count({ where: { image: img.url } }),
    ]);
    if (otherProdRefs === 0 && otherCatRefs === 0) {
      await deleteImage(img.url);
    }
  }
  await audit(admin.id, "PRODUCT_DELETED", "Product", id, { name: product.name, sku: product.sku });
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/admin/products");
  redirect("/admin/products");
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------

export async function updateOrderAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const id = String(fd.get("id") || "");
  const status = String(fd.get("status") || "") as OrderStatus;
  const paymentStatus = String(fd.get("paymentStatus") || "") as PaymentStatus;
  const trackingNumber = String(fd.get("trackingNumber") || "").trim().slice(0, 80) || null;
  const adminNote = String(fd.get("adminNote") || "").trim().slice(0, 1000) || null;
  const doRestock = fd.get("restock") === "on";

  if (!Object.values(OrderStatus).includes(status)) return { error: "Invalid order status." };
  if (!Object.values(PaymentStatus).includes(paymentStatus)) return { error: "Invalid payment status." };

  const existing = await db.order.findUnique({ where: { id } });
  if (!existing) return { error: "Order not found." };

  // Only managers can issue REFUNDED status
  if ((status === "REFUNDED" || paymentStatus === "REFUNDED") && !MANAGERS.includes(admin.role)) {
    return { error: "Only Admins can mark orders as refunded." };
  }

  await db.order.update({
    where: { id },
    data: { status, paymentStatus, trackingNumber, adminNote },
  });

  if (doRestock && (status === "CANCELLED" || status === "REFUNDED") && existing.status !== status) {
    await restock(id);
  }

  await audit(admin.id, "ORDER_UPDATED", "Order", id, {
    orderNumber: existing.orderNumber,
    fromStatus: existing.status,
    toStatus: status,
    paymentStatus,
    trackingNumber,
    restocked: doRestock,
  });

  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
  return { ok: true, message: "Order updated." };
}

/** UK GDPR Article 17 erasure while preserving anonymised HMRC financial figures. */
export async function anonymiseOrderAction(id: string): Promise<ActionState> {
  const admin = await requireAdmin({ roles: MANAGERS });
  const existing = await db.order.findUnique({ where: { id } });
  if (!existing) return { error: "Order not found." };
  await db.order.update({
    where: { id },
    data: {
      email: `anonymised-${existing.orderNumber.toLowerCase()}@deleted.local`,
      firstName: "Anonymised",
      lastName: "Customer",
      phone: "00000000000",
      addressLine1: "Removed (UK GDPR)",
      addressLine2: null,
      city: "Removed",
      county: null,
      postcode: "REMOVED",
      customerNote: null,
      adminNote: existing.adminNote ? `${existing.adminNote}\n[Personal data anonymised]` : "[Personal data anonymised]",
      anonymisedAt: new Date(),
    },
  });
  await audit(admin.id, "ORDER_GDPR_ANONYMISED", "Order", id, { orderNumber: existing.orderNumber });
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin/orders");
  return { ok: true, message: "Personal data anonymised while preserving accounting totals." };
}

// ---------------------------------------------------------------------------
// Messages & Admin Users
// ---------------------------------------------------------------------------

export async function markMessageReadAction(id: string, isRead: boolean): Promise<void> {
  const admin = await requireAdmin();
  await db.contactMessage.update({ where: { id }, data: { isRead } });
  await audit(admin.id, "MESSAGE_READ_TOGGLED", "ContactMessage", id, { isRead });
  revalidatePath("/admin/messages");
}

export async function createAdminUserAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const actor = await requireAdmin({ roles: ["SUPER_ADMIN"] });
  const name = String(fd.get("name") || "").trim().slice(0, 80);
  const email = String(fd.get("email") || "").trim().toLowerCase().slice(0, 254);
  const password = String(fd.get("password") || "");
  const role = String(fd.get("role") || "STAFF") as Role;

  if (!name || !z.string().email().safeParse(email).success) return { error: "Enter a valid name and email." };
  if (!Object.values(Role).includes(role)) return { error: "Invalid role." };
  const err = passwordPolicyError(password, email);
  if (err) return { error: err };

  try {
    const created = await db.adminUser.create({
      data: { name, email, role, passwordHash: await hashPassword(password) },
    });
    await audit(actor.id, "ADMIN_USER_CREATED", "AdminUser", created.id, { email, role });
  } catch {
    return { error: "An account with that email already exists." };
  }
  revalidatePath("/admin/users");
  return { ok: true, message: "User created. They will be prompted to enable 2FA on first sign-in." };
}

export async function toggleAdminUserAction(id: string, isActive: boolean): Promise<ActionState> {
  const actor = await requireAdmin({ roles: ["SUPER_ADMIN"] });
  if (actor.id === id) return { error: "You cannot deactivate your own account." };
  await db.adminUser.update({ where: { id }, data: { isActive } });
  if (!isActive) await destroyAllSessions(id);
  await audit(actor.id, isActive ? "ADMIN_USER_ENABLED" : "ADMIN_USER_DISABLED", "AdminUser", id);
  revalidatePath("/admin/users");
  return { ok: true };
}
