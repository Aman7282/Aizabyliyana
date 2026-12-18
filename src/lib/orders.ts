import "server-only";
import crypto from "node:crypto";
import { z } from "zod";
import type { PaymentMethod, Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { calculateShipping, shippingConfig } from "@/lib/shipping";
import { randomToken, safeEqual, sha256 } from "@/lib/security/crypto";
import { COUNTRIES, CUSTOM_SIZE, MEASUREMENT_KEYS } from "@/lib/site";
import { parseSizes } from "@/lib/sizes";

const UK_POSTCODE = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;
const text = (max: number) => z.string().trim().min(1, "Required").max(max);
const optText = (max: number) =>
  z.string().trim().max(max).optional().transform((v) => (v ? v : undefined));

const inches = z.number().min(1).max(80);
export const measurementsSchema = z
  .object({
    ...Object.fromEntries(MEASUREMENT_KEYS.map((k) => [k, inches])),
    wearerName: text(100),
    notes: z.string().trim().max(500).optional(),
  })
  .strict();

export const cartItemSchema = z.object({
  productId: z.string().min(1).max(40),
  size: z.string().max(20).optional().nullable(),
  quantity: z.number().int().min(1).max(10),
  measurements: measurementsSchema.optional().nullable(),
});

export const checkoutSchema = z
  .object({
    email: z.string().trim().toLowerCase().max(254).email("Enter a valid email"),
    firstName: text(60),
    lastName: text(60),
    phone: z.string().trim().regex(/^\+?[0-9\s()-]{7,20}$/, "Enter a valid phone number"),
    addressLine1: text(120),
    addressLine2: optText(120),
    city: text(80),
    county: optText(80),
    postcode: text(12),
    country: z.string().refine((c) => COUNTRIES.some((x) => x.code === c), "Select a country"),
    paymentMethod: z.enum(["STRIPE", "PAYPAL", "BANK_TRANSFER", "COD"]),
    customerNote: optText(500),
    marketingOptIn: z.boolean(),
    acceptTerms: z.literal(true, { error: "You must accept the terms to continue" }),
    items: z.array(cartItemSchema).min(1, "Your bag is empty").max(30),
  })
  .superRefine((d, ctx) => {
    if (d.country === "GB" && !UK_POSTCODE.test(d.postcode))
      ctx.addIssue({ code: "custom", path: ["postcode"], message: "Enter a valid UK postcode" });
    if (d.paymentMethod === "COD" && d.country !== "GB")
      ctx.addIssue({ code: "custom", path: ["paymentMethod"], message: "Cash on delivery is only available in the UK" });
  });

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export class CheckoutError extends Error {}

function orderNumber(): string {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `AZ${ymd}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

/**
 * Creates an order. Prices, stock and totals are ALWAYS taken from the database —
 * nothing price-related from the browser is trusted.
 */
export async function createOrder(input: CheckoutInput) {
  const ids = [...new Set(input.items.map((i) => i.productId))];
  const products = await db.product.findMany({ where: { id: { in: ids }, isActive: true } });
  const byId = new Map(products.map((p) => [p.id, p]));

  const lines: Prisma.OrderItemCreateWithoutOrderInput[] = [];
  const needed = new Map<string, number>();
  let subtotal = 0;

  for (const item of input.items) {
    const p = byId.get(item.productId);
    if (!p) throw new CheckoutError("An item in your bag is no longer available. Please review your bag.");

    const isCustom = item.size === CUSTOM_SIZE;
    const productSizes = parseSizes(p.sizes);
    if (isCustom) {
      if (!p.allowCustomStitching) throw new CheckoutError(`${p.name} is not available for custom stitching.`);
      if (!item.measurements) throw new CheckoutError(`Please provide your measurements for ${p.name}.`);
    } else if (!item.size || !productSizes.includes(item.size) || item.measurements) {
      throw new CheckoutError(`Please choose a valid size for ${p.name}.`);
    }

    needed.set(p.id, (needed.get(p.id) ?? 0) + item.quantity);
    const unit = p.pricePence + (isCustom ? p.stitchingFeePence : 0);
    const line = unit * item.quantity;
    subtotal += line;
    lines.push({
      product: { connect: { id: p.id } },
      name: p.name,
      sku: p.sku,
      size: item.size || null,
      measurements: isCustom && item.measurements ? (item.measurements as Prisma.InputJsonValue) : undefined,
      unitPricePence: unit,
      quantity: item.quantity,
      lineTotalPence: line,
    });
  }

  for (const [id, qty] of needed) {
    const p = byId.get(id)!;
    if (p.stock < qty) throw new CheckoutError(`Sorry, only ${p.stock} of ${p.name} left in stock.`);
  }

  const shipping =
    calculateShipping(subtotal, input.country) + (input.paymentMethod === "COD" ? shippingConfig.codFeePence : 0);
  const token = randomToken(24);

  const order = await db.$transaction(async (tx) => {
    // Atomic conditional decrement prevents overselling under concurrent checkouts
    for (const [id, qty] of needed) {
      const res = await tx.product.updateMany({
        where: { id, stock: { gte: qty } },
        data: { stock: { decrement: qty } },
      });
      if (res.count !== 1) throw new CheckoutError("An item just sold out. Please review your bag.");
    }
    return tx.order.create({
      data: {
        orderNumber: orderNumber(),
        accessHash: sha256(token),
        email: input.email,
        firstName: input.firstName,
        lastName: input.lastName,
        phone: input.phone,
        addressLine1: input.addressLine1,
        addressLine2: input.addressLine2,
        city: input.city,
        county: input.county,
        postcode: input.postcode.toUpperCase(),
        country: input.country,
        subtotalPence: subtotal,
        shippingPence: shipping,
        totalPence: subtotal + shipping,
        paymentMethod: input.paymentMethod as PaymentMethod,
        paymentStatus: input.paymentMethod === "BANK_TRANSFER" ? "AWAITING" : "UNPAID",
        customerNote: input.customerNote,
        marketingOptIn: input.marketingOptIn,
        items: { create: lines },
      },
      include: { items: true },
    });
  });

  return { order, token };
}

/** Marks an order paid only if the amount received matches exactly (prevents tampering). */
export async function markOrderPaid(orderId: string, amountPence: number, ref: string): Promise<boolean> {
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order) return false;
  if (order.paymentStatus === "PAID") return true; // idempotent
  if (order.totalPence !== amountPence) {
    console.error(`Payment amount mismatch for ${order.orderNumber}: expected ${order.totalPence}, got ${amountPence}`);
    await db.order.update({ where: { id: orderId }, data: { paymentStatus: "FAILED", adminNote: `Amount mismatch: received ${amountPence}p` } });
    return false;
  }
  await db.order.update({
    where: { id: orderId },
    data: { paymentStatus: "PAID", paymentRef: ref, status: order.status === "PENDING" ? "PROCESSING" : order.status },
  });
  return true;
}

export async function getOrderForCustomer(orderNumber: string, token: string | undefined | null) {
  if (!token || token.length > 64 || !/^AZ\d{6}-[A-F0-9]{6}$/.test(orderNumber)) return null;
  const order = await db.order.findUnique({ where: { orderNumber }, include: { items: true } });
  if (!order || !safeEqual(order.accessHash, sha256(token))) return null;
  return order;
}

/** Return stock when an order is cancelled/refunded. */
export async function restock(orderId: string) {
  const items = await db.orderItem.findMany({ where: { orderId } });
  await db.$transaction(
    items
      .filter((i) => i.productId)
      .map((i) => db.product.update({ where: { id: i.productId! }, data: { stock: { increment: i.quantity } } })),
  );
}
