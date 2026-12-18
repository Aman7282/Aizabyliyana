import { NextResponse } from "next/server";
import { getOrderForCustomer, markOrderPaid } from "@/lib/orders";
import { capturePaypalOrder } from "@/lib/payments/paypal";
import { site } from "@/lib/site";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const orderNumber = url.searchParams.get("order") || "";
  const token = url.searchParams.get("t") || "";
  const paypalToken = url.searchParams.get("token") || "";

  const order = await getOrderForCustomer(orderNumber, token);
  if (!order) {
    return NextResponse.redirect(`${site.url}/shop`);
  }

  const confirm = `${site.url}/order/${order.orderNumber}?t=${encodeURIComponent(token)}`;
  if (!order.paypalOrderId || (paypalToken && paypalToken !== order.paypalOrderId)) {
    return NextResponse.redirect(`${confirm}&error=payment`);
  }

  try {
    const cap = await capturePaypalOrder(order.paypalOrderId);
    if (cap && cap.currency === "GBP") {
      const ok = await markOrderPaid(order.id, cap.amountPence, cap.captureId);
      return NextResponse.redirect(`${confirm}&${ok ? "paid=1" : "error=amount"}`);
    }
    return NextResponse.redirect(`${confirm}&error=payment`);
  } catch (e) {
    console.error("PayPal return capture failed", e);
    return NextResponse.redirect(`${confirm}&error=payment`);
  }
}
