"use client";

import { productSlug } from "@/lib/product-seo";
import Image from "next/image";
import Link from "next/link";
import { formatGBP } from "@/lib/money";
import { useCart } from "./CartProvider";

export function CartView({ freeThresholdPence, ukShippingPence }: { freeThresholdPence: number; ukShippingPence: number }) {
  const { lines, subtotalPence, ready, update, remove } = useCart();

  if (!ready) return <p className="py-12 text-center text-muted">Loading your bag…</p>;

  if (lines.length === 0) {
    return (
      <div className="py-16 text-center space-y-5">
        <p className="font-display text-3xl">Your bag is empty</p>
        <p className="text-muted">Discover our hand-embellished pure silk and sheesha silk collections.</p>
        <Link href="/shop" className="btn btn-dark rounded-full">Continue Shopping</Link>
      </div>
    );
  }

  const remaining = Math.max(0, freeThresholdPence - subtotalPence);
  const estShipping = subtotalPence >= freeThresholdPence ? 0 : ukShippingPence;

  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <div className="lg:col-span-8 divide-y divide-sand border-y border-sand">
        {lines.map((line) => (
          <div key={line.key} className="flex gap-5 py-6">
            <Link href={`/products/${productSlug(line.slug)}`} className="relative h-32 w-24 flex-none overflow-hidden rounded bg-sand">
              <Image src={line.image || "/images/placeholder.svg"} alt={line.name} fill sizes="96px" className="object-cover" />
            </Link>
            <div className="flex flex-1 flex-col justify-between">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <Link href={`/products/${productSlug(line.slug)}`} className="font-display text-xl hover:text-maroon">
                    {line.name}
                  </Link>
                  {line.size && <p className="text-xs uppercase tracking-wider text-muted mt-1">Size: {line.size}</p>}
                  {line.measurements && (
                    <p className="text-xs text-muted mt-1">Made for: {line.measurements.wearerName || "Custom fit"}</p>
                  )}
                </div>
                <p className="text-sm font-medium">{formatGBP(line.pricePence * line.quantity)}</p>
              </div>

              <div className="flex items-center justify-between pt-4">
                <div className="flex items-center border border-[#d8d2c8]">
                  <button
                    type="button"
                    className="px-2.5 py-1 hover:bg-sand"
                    aria-label="Decrease quantity"
                    onClick={() => update(line.key, line.quantity - 1)}
                  >
                    −
                  </button>
                  <span className="w-8 text-center text-sm">{line.quantity}</span>
                  <button
                    type="button"
                    className="px-2.5 py-1 hover:bg-sand"
                    aria-label="Increase quantity"
                    onClick={() => update(line.key, line.quantity + 1)}
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => remove(line.key)}
                  className="text-xs uppercase tracking-wider text-muted underline hover:text-maroon"
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <aside className="lg:col-span-4">
        <div className="rounded-lg bg-ivory p-6 space-y-5 border border-sand">
          <h2 className="font-display text-2xl">Order Summary</h2>
          <div className="text-xs text-muted border-b border-sand pb-4">
            {remaining === 0
              ? "You qualify for free UK standard delivery."
              : `Add ${formatGBP(remaining)} more for free UK standard delivery.`}
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Subtotal</span>
              <span>{formatGBP(subtotalPence)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">UK Delivery (est.)</span>
              <span>{estShipping === 0 ? "Free" : formatGBP(estShipping)}</span>
            </div>
            <div className="flex justify-between border-t border-sand pt-3 text-base font-medium">
              <span>Total</span>
              <span>{formatGBP(subtotalPence + estShipping)}</span>
            </div>
            <p className="text-[11px] text-muted">Prices include VAT where applicable. Final total verified securely at checkout.</p>
          </div>
          <Link href="/checkout" className="btn w-full rounded-full bg-maroon text-white hover:bg-maroon-dark">
            Proceed to Checkout
          </Link>
          <Link href="/shop" className="block text-center text-xs uppercase tracking-wider text-muted hover:text-ink">
            Continue Shopping
          </Link>
        </div>
      </aside>
    </div>
  );
}
