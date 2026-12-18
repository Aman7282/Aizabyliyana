import "server-only";
import type { Order } from "@/generated/prisma/client";
import { site } from "@/lib/site";

const base = () =>
  process.env.PAYPAL_MODE === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";

async function accessToken(): Promise<string> {
  const id = process.env.PAYPAL_CLIENT_ID;
  const secret = process.env.PAYPAL_CLIENT_SECRET;
  if (!id || !secret) throw new Error("PayPal is not configured");
  const res = await fetch(`${base()}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`PayPal auth failed (${res.status})`);
  return (await res.json()).access_token as string;
}

const gbp = (pence: number) => (pence / 100).toFixed(2);

/** Creates a PayPal order and returns the buyer approval URL. */
export async function createPaypalOrder(order: Order, token: string) {
  const confirmUrl = `${site.url}/order/${order.orderNumber}?t=${encodeURIComponent(token)}`;
  const res = await fetch(`${base()}/v2/checkout/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${await accessToken()}`,
      "Content-Type": "application/json",
      "PayPal-Request-Id": `order-${order.id}`, // idempotency
    },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          reference_id: order.id,
          invoice_id: order.orderNumber,
          amount: {
            currency_code: "GBP",
            value: gbp(order.totalPence),
            breakdown: {
              item_total: { currency_code: "GBP", value: gbp(order.subtotalPence) },
              shipping: { currency_code: "GBP", value: gbp(order.shippingPence) },
            },
          },
        },
      ],
      payment_source: {
        paypal: {
          experience_context: {
            brand_name: site.name,
            locale: "en-GB",
            shipping_preference: "NO_SHIPPING",
            user_action: "PAY_NOW",
            return_url: `${site.url}/api/paypal/return?order=${order.orderNumber}&t=${encodeURIComponent(token)}`,
            cancel_url: `${confirmUrl}&cancelled=1`,
          },
        },
      },
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`PayPal create order failed (${res.status})`);
  const data = await res.json();
  const approve = (data.links as { rel: string; href: string }[]).find((l) => l.rel === "payer-action" || l.rel === "approve");
  if (!approve) throw new Error("PayPal approval link missing");
  return { id: data.id as string, approveUrl: approve.href };
}

/** Captures an approved PayPal order. Returns captured amount (pence) + capture id when COMPLETED. */
export async function capturePaypalOrder(paypalOrderId: string) {
  const res = await fetch(`${base()}/v2/checkout/orders/${encodeURIComponent(paypalOrderId)}/capture`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${await accessToken()}`,
      "Content-Type": "application/json",
      "PayPal-Request-Id": `capture-${paypalOrderId}`,
    },
    cache: "no-store",
  });
  const data = await res.json();
  if (!res.ok && data?.details?.[0]?.issue !== "ORDER_ALREADY_CAPTURED") {
    throw new Error(`PayPal capture failed (${res.status})`);
  }
  const capture = data?.purchase_units?.[0]?.payments?.captures?.[0];
  if (!capture || capture.status !== "COMPLETED") return null;
  const value = Math.round(parseFloat(capture.amount.value) * 100);
  return { captureId: capture.id as string, amountPence: value, currency: capture.amount.currency_code as string };
}
