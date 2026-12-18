"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { CheckoutError, checkoutSchema, createOrder } from "@/lib/orders";
import { enabledPaymentMethods } from "@/lib/payments";
import { createPaypalOrder } from "@/lib/payments/paypal";
import { createStripeCheckout } from "@/lib/payments/stripe";
import { getClientIp } from "@/lib/security/ip";
import { rateLimit } from "@/lib/security/rate-limit";

export type FormState = { ok?: boolean; error?: string; message?: string };

const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.string().trim().toLowerCase().max(254).email("Enter a valid email"),
  phone: z.string().trim().max(25).optional(),
  subject: z.string().trim().min(2, "Enter a subject").max(120),
  message: z.string().trim().min(10, "Please enter at least 10 characters").max(2000),
});

export async function submitContact(_prev: FormState, fd: FormData): Promise<FormState> {
  if (String(fd.get("website") || "").trim() !== "") return { ok: true }; // honeypot

  const ip = await getClientIp();
  if (!(await rateLimit(`contact:${ip}`, 5, 15 * 60_000))) {
    return { error: "Too many messages sent. Please wait 15 minutes or call us directly." };
  }

  const parsed = contactSchema.safeParse({
    name: fd.get("name"),
    email: fd.get("email"),
    phone: fd.get("phone") || undefined,
    subject: fd.get("subject"),
    message: fd.get("message"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Please check your details." };
  }

  await db.contactMessage.create({ data: parsed.data });
  return { ok: true, message: "Thank you for contacting Aiza by Liyaana. Our team will respond within 1 working day." };
}

export async function subscribeNewsletter(_prev: FormState, fd: FormData): Promise<FormState> {
  if (String(fd.get("website") || "").trim() !== "") return { ok: true }; // honeypot

  const ip = await getClientIp();
  if (!(await rateLimit(`newsletter:${ip}`, 6, 15 * 60_000))) {
    return { error: "Too many requests. Please try again later." };
  }

  const email = z.string().trim().toLowerCase().max(254).email().safeParse(fd.get("email"));
  if (!email.success) return { error: "Please enter a valid email address." };
  if (fd.get("consent") !== "on") return { error: "Please tick the consent box to subscribe." };

  const consentText = "Opted in to Aiza by Liyaana marketing emails (new collections & offers) via footer form.";
  await db.newsletterSubscriber.upsert({
    where: { email: email.data },
    update: { consentText },
    create: { email: email.data, consentText },
  });
  return { ok: true, message: "Welcome to The Aiza Circle. You are now subscribed." };
}

export type PlaceOrderResult =
  | { ok: true; redirectUrl: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export async function placeOrder(raw: unknown): Promise<PlaceOrderResult> {
  const ip = await getClientIp();
  if (!(await rateLimit(`checkout:${ip}`, 10, 15 * 60_000))) {
    return { ok: false, error: "Too many checkout attempts. Please wait a few minutes and try again." };
  }

  const parsed = checkoutSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] || "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, error: parsed.error.issues[0]?.message || "Please check the form.", fieldErrors };
  }

  const allowed = enabledPaymentMethods().map((m) => m.id);
  if (!allowed.includes(parsed.data.paymentMethod)) {
    return { ok: false, error: "Selected payment method is currently unavailable." };
  }

  try {
    const { order, token } = await createOrder(parsed.data);
    const confirmUrl = `/order/${order.orderNumber}?t=${encodeURIComponent(token)}`;

    if (parsed.data.marketingOptIn) {
      await db.newsletterSubscriber
        .upsert({
          where: { email: order.email },
          update: {},
          create: { email: order.email, consentText: `Opted in at checkout for order ${order.orderNumber}.` },
        })
        .catch(() => {});
    }

    if (order.paymentMethod === "STRIPE") {
      const session = await createStripeCheckout(order, token);
      await db.order.update({ where: { id: order.id }, data: { stripeSessionId: session.id } });
      if (!session.url) throw new Error("Stripe session URL missing");
      return { ok: true, redirectUrl: session.url };
    }

    if (order.paymentMethod === "PAYPAL") {
      const pp = await createPaypalOrder(order, token);
      await db.order.update({ where: { id: order.id }, data: { paypalOrderId: pp.id } });
      return { ok: true, redirectUrl: pp.approveUrl };
    }

    return { ok: true, redirectUrl: confirmUrl };
  } catch (e) {
    if (e instanceof CheckoutError) return { ok: false, error: e.message };
    console.error("placeOrder failed", e);
    return { ok: false, error: "We could not complete your order right now. Please try again or contact support." };
  }
}
