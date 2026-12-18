import "server-only";
import Stripe from "stripe";
import type { Order, OrderItem } from "@/generated/prisma/client";
import { site } from "@/lib/site";

let client: Stripe | null = null;
export function stripe(): Stripe {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error("Stripe is not configured");
  client ??= new Stripe(process.env.STRIPE_SECRET_KEY);
  return client;
}

/**
 * Stripe-hosted Checkout: card data never touches our servers (PCI DSS SAQ-A scope),
 * with Strong Customer Authentication (3-D Secure) handled by Stripe as required in the UK.
 */
export async function createStripeCheckout(order: Order & { items: OrderItem[] }, accessToken: string) {
  const line_items: Stripe.Checkout.SessionCreateParams.LineItem[] = order.items.map((i) => ({
    quantity: i.quantity,
    price_data: {
      currency: "gbp",
      unit_amount: i.unitPricePence,
      product_data: { name: i.size ? `${i.name} (${i.size})` : i.name },
    },
  }));
  if (order.shippingPence > 0) {
    line_items.push({
      quantity: 1,
      price_data: { currency: "gbp", unit_amount: order.shippingPence, product_data: { name: "Delivery" } },
    });
  }

  const confirmUrl = `${site.url}/order/${order.orderNumber}?t=${encodeURIComponent(accessToken)}`;
  return stripe().checkout.sessions.create(
    {
      mode: "payment",
      line_items,
      customer_email: order.email,
      client_reference_id: order.id,
      metadata: { orderId: order.id, orderNumber: order.orderNumber },
      success_url: `${confirmUrl}&paid=1`,
      cancel_url: `${confirmUrl}&cancelled=1`,
      expires_at: Math.floor(Date.now() / 1000) + 60 * 60, // 1 hour
    },
    { idempotencyKey: `checkout-${order.id}` },
  );
}
