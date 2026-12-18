import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatGBP, vatPortion } from "@/lib/money";
import { getOrderForCustomer } from "@/lib/orders";
import { PAYMENT_LABELS, bankDetails } from "@/lib/payments";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Order Confirmation",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ t?: string; paid?: string; cancelled?: string; error?: string }>;
}) {
  const { orderNumber } = await params;
  const { t, paid, cancelled, error } = await searchParams;
  const order = await getOrderForCustomer(orderNumber, t);
  if (!order) notFound();

  const bank = bankDetails();

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 md:px-8 space-y-8">
      <div className="text-center space-y-2 border-b border-sand pb-8">
        <p className="eyebrow">Order Reference</p>
        <h1 className="font-display text-4xl md:text-5xl">Thank you, {order.firstName}</h1>
        <p className="text-sm text-muted">Order <strong>{order.orderNumber}</strong></p>
      </div>

      {paid && order.paymentStatus === "PAID" && (
        <div className="rounded border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          Payment received! We are now preparing your order.
        </div>
      )}
      {cancelled && (
        <div className="rounded border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Payment was cancelled. If you would like to complete your order, please contact us on {site.phone} quoting {order.orderNumber}.
        </div>
      )}
      {error && (
        <div className="rounded border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          We could not confirm your payment automatically. Please do not pay again — contact {site.email} quoting {order.orderNumber}.
        </div>
      )}

      {order.paymentMethod === "BANK_TRANSFER" && order.paymentStatus !== "PAID" && (
        <div className="rounded-lg border border-gold/50 bg-ivory p-6 space-y-2 text-sm">
          <h2 className="font-display text-2xl">Bank Transfer Instructions</h2>
          <p className="text-muted">Please transfer <strong>{formatGBP(order.totalPence)}</strong> using reference <strong>{order.orderNumber}</strong>. Your order ships once payment clears.</p>
          <dl className="grid grid-cols-2 gap-2 pt-3 max-w-sm">
            {bank.accountName && (<><dt className="text-muted">Account Name</dt><dd>{bank.accountName}</dd></>)}
            {bank.bankName && (<><dt className="text-muted">Bank</dt><dd>{bank.bankName}</dd></>)}
            {bank.sortCode && (<><dt className="text-muted">Sort Code</dt><dd>{bank.sortCode}</dd></>)}
            {bank.accountNumber && (<><dt className="text-muted">Account Number</dt><dd>{bank.accountNumber}</dd></>)}
            {bank.iban && (<><dt className="text-muted">IBAN</dt><dd>{bank.iban}</dd></>)}
          </dl>
        </div>
      )}

      {order.paymentMethod === "COD" && (
        <div className="rounded-lg border border-sand bg-ivory p-5 text-sm">
          <strong>Cash on Delivery:</strong> Please have {formatGBP(order.totalPence)} ready upon delivery. Our team may confirm your order via WhatsApp/phone before dispatch.
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2 text-sm border-b border-sand pb-6">
        <div>
          <h3 className="label">Order Status</h3>
          <p>{order.status} · Payment: {PAYMENT_LABELS[order.paymentMethod]} ({order.paymentStatus})</p>
          {order.trackingNumber && <p className="mt-1">Tracking: <strong>{order.trackingNumber}</strong></p>}
        </div>
        <div>
          <h3 className="label">Delivery Address</h3>
          <p>
            {order.firstName} {order.lastName}<br />
            {order.addressLine1}{order.addressLine2 ? `, ${order.addressLine2}` : ""}<br />
            {order.city}{order.county ? `, ${order.county}` : ""} {order.postcode}<br />
            {order.country}
          </p>
        </div>
      </div>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-sand text-left text-xs uppercase tracking-wider text-muted">
            <th className="py-2">Item</th>
            <th className="py-2 text-center">Qty</th>
            <th className="py-2 text-right">Total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-sand">
          {order.items.map((item) => (
            <tr key={item.id}>
              <td className="py-3">
                <p className="font-medium">{item.name}</p>
                <p className="text-xs text-muted">{item.sku}{item.size ? ` · ${item.size}` : ""}</p>
              </td>
              <td className="py-3 text-center">{item.quantity}</td>
              <td className="py-3 text-right">{formatGBP(item.lineTotalPence)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="space-y-1 text-sm border-t border-sand pt-4">
        <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>{formatGBP(order.subtotalPence)}</span></div>
        <div className="flex justify-between"><span className="text-muted">Delivery</span><span>{order.shippingPence === 0 ? "Free" : formatGBP(order.shippingPence)}</span></div>
        <div className="flex justify-between text-base font-medium pt-2 border-t border-sand"><span>Total</span><span>{formatGBP(order.totalPence)}</span></div>
        {site.business.vatNumber && (
          <p className="text-xs text-muted text-right">Includes 20% VAT of {formatGBP(vatPortion(order.totalPence))}</p>
        )}
      </div>

      <p className="text-xs text-muted text-center">
        Bookmark this private link to check your order status anytime. Questions? Email{" "}
        <a href={`mailto:${site.email}`} className="underline">{site.email}</a> or call {site.phone}.
      </p>
      <div className="text-center">
        <Link href="/shop" className="btn btn-outline rounded-full">Continue Shopping</Link>
      </div>
    </div>
  );
}
