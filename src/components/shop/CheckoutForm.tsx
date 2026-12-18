"use client";

import Link from "next/link";
import { useState } from "react";
import { placeOrder } from "@/app/actions/shop";
import { formatGBP } from "@/lib/money";
import { COUNTRIES } from "@/lib/site";
import { useCart } from "./CartProvider";

type Method = { id: "STRIPE" | "PAYPAL" | "BANK_TRANSFER" | "COD"; label: string; description: string };

type Props = {
  methods: Method[];
  ukShippingPence: number;
  intlShippingPence: number;
  freeThresholdPence: number;
  codFeePence: number;
};

export function CheckoutForm({ methods, ukShippingPence, intlShippingPence, freeThresholdPence, codFeePence }: Props) {
  const { lines, subtotalPence, ready, clear } = useCart();
  const [country, setCountry] = useState("GB");
  const [method, setMethod] = useState<Method["id"]>(methods[0]?.id ?? "COD");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  if (!ready) return <p className="py-12 text-center text-muted">Loading checkout…</p>;

  if (lines.length === 0) {
    return (
      <div className="py-16 text-center space-y-4">
        <p className="font-display text-3xl">Your bag is empty</p>
        <Link href="/shop" className="btn btn-dark rounded-full">Browse Collection</Link>
      </div>
    );
  }

  const shipping =
    (country === "GB" ? (subtotalPence >= freeThresholdPence ? 0 : ukShippingPence) : intlShippingPence) +
    (method === "COD" ? codFeePence : 0);

  const visibleMethods = methods.filter((m) => (m.id === "COD" ? country === "GB" : true));

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setSubmitting(true);

    const fd = new FormData(e.currentTarget);
    const payload = {
      email: String(fd.get("email") || ""),
      firstName: String(fd.get("firstName") || ""),
      lastName: String(fd.get("lastName") || ""),
      phone: String(fd.get("phone") || ""),
      addressLine1: String(fd.get("addressLine1") || ""),
      addressLine2: String(fd.get("addressLine2") || ""),
      city: String(fd.get("city") || ""),
      county: String(fd.get("county") || ""),
      postcode: String(fd.get("postcode") || ""),
      country,
      paymentMethod: method,
      customerNote: String(fd.get("customerNote") || ""),
      marketingOptIn: fd.get("marketingOptIn") === "on",
      acceptTerms: fd.get("acceptTerms") === "on",
      items: lines.map((l) => ({
        productId: l.productId,
        size: l.size,
        quantity: l.quantity,
        measurements: l.measurements ?? null,
      })),
    };

    try {
      const res = await placeOrder(payload);
      if (!res.ok) {
        setError(res.error || "Unable to place order. Please check your details.");
        if (res.fieldErrors) setFieldErrors(res.fieldErrors);
        setSubmitting(false);
        return;
      }
      clear();
      if (res.redirectUrl) {
        window.location.assign(res.redirectUrl);
      }
    } catch {
      setError("A network error occurred. Please try again.");
      setSubmitting(false);
    }
  };

  const err = (k: string) => fieldErrors[k] && <p className="field-error">{fieldErrors[k]}</p>;

  return (
    <form onSubmit={onSubmit} className="grid gap-12 lg:grid-cols-12">
      <div className="lg:col-span-7 space-y-10">
        <section className="space-y-4">
          <h2 className="font-display text-2xl border-b border-sand pb-2">Contact Details</h2>
          <div>
            <label className="label" htmlFor="email">Email Address *</label>
            <input id="email" name="email" type="email" required autoComplete="email" className="input" />
            {err("email")}
          </div>
          <div>
            <label className="label" htmlFor="phone">Phone / WhatsApp Number *</label>
            <input id="phone" name="phone" type="tel" required autoComplete="tel" placeholder="+44 7..." className="input" />
            {err("phone")}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl border-b border-sand pb-2">Delivery Address</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="firstName">First Name *</label>
              <input id="firstName" name="firstName" required autoComplete="given-name" className="input" />
              {err("firstName")}
            </div>
            <div>
              <label className="label" htmlFor="lastName">Last Name *</label>
              <input id="lastName" name="lastName" required autoComplete="family-name" className="input" />
              {err("lastName")}
            </div>
          </div>
          <div>
            <label className="label" htmlFor="addressLine1">Address Line 1 *</label>
            <input id="addressLine1" name="addressLine1" required autoComplete="address-line1" className="input" />
            {err("addressLine1")}
          </div>
          <div>
            <label className="label" htmlFor="addressLine2">Address Line 2 (Optional)</label>
            <input id="addressLine2" name="addressLine2" autoComplete="address-line2" className="input" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="city">Town / City *</label>
              <input id="city" name="city" required autoComplete="address-level2" className="input" />
              {err("city")}
            </div>
            <div>
              <label className="label" htmlFor="county">County (Optional)</label>
              <input id="county" name="county" autoComplete="address-level1" className="input" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="postcode">Postcode *</label>
              <input id="postcode" name="postcode" required autoComplete="postal-code" placeholder="M1 1AE" className="input" />
              {err("postcode")}
            </div>
            <div>
              <label className="label" htmlFor="country">Country *</label>
              <select
                id="country"
                name="country"
                value={country}
                onChange={(e) => {
                  const next = e.target.value;
                  setCountry(next);
                  if (next !== "GB" && method === "COD") {
                    const fallback = methods.find((m) => m.id !== "COD");
                    if (fallback) setMethod(fallback.id);
                  }
                }}
                className="input"
              >
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="label" htmlFor="customerNote">Order / Delivery Notes (Optional)</label>
            <textarea id="customerNote" name="customerNote" rows={2} maxLength={500} className="input" />
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl border-b border-sand pb-2">Payment Method</h2>
          <div className="space-y-3">
            {visibleMethods.map((m) => (
              <label
                key={m.id}
                className={`flex items-start gap-3 border p-4 cursor-pointer transition ${
                  method === m.id ? "border-maroon bg-ivory" : "border-[#d8d2c8]"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={m.id}
                  checked={method === m.id}
                  onChange={() => setMethod(m.id)}
                  className="mt-1 accent-maroon"
                />
                <span>
                  <span className="block font-medium text-sm">{m.label}</span>
                  <span className="block text-xs text-muted mt-0.5">{m.description}</span>
                </span>
              </label>
            ))}
          </div>
          {err("paymentMethod")}
        </section>

        <section className="space-y-3 text-sm">
          <label className="flex items-start gap-3 cursor-pointer">
            <input type="checkbox" name="acceptTerms" required className="mt-1 accent-maroon" />
            <span>
              I agree to the{" "}
              <Link href="/terms-and-conditions" className="underline hover:text-maroon" target="_blank">
                Terms &amp; Conditions
              </Link>{" "}
              and{" "}
              <Link href="/returns-and-refunds" className="underline hover:text-maroon" target="_blank">
                Returns &amp; Refunds Policy
              </Link>
              , and understand that bespoke / custom-stitched orders are made to order. *
            </span>
          </label>
          {err("acceptTerms")}

          <label className="flex items-start gap-3 cursor-pointer text-muted">
            <input type="checkbox" name="marketingOptIn" className="mt-1 accent-maroon" />
            <span>Optional: email me about new collections and offers (you can unsubscribe at any time).</span>
          </label>
        </section>
      </div>

      <aside className="lg:col-span-5">
        <div className="sticky top-28 rounded-lg border border-sand bg-ivory p-6 space-y-5">
          <h2 className="font-display text-2xl">Your Order</h2>
          <ul className="divide-y divide-sand text-sm">
            {lines.map((l) => (
              <li key={l.key} className="flex justify-between gap-4 py-3">
                <div>
                  <p className="font-medium">{l.name} × {l.quantity}</p>
                  {l.size && <p className="text-xs text-muted">{l.size}</p>}
                  {l.measurements?.wearerName && <p className="text-xs text-muted">Made for: {l.measurements.wearerName}</p>}
                </div>
                <span>{formatGBP(l.pricePence * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="space-y-2 border-t border-sand pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Subtotal</span>
              <span>{formatGBP(subtotalPence)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Delivery</span>
              <span>{shipping === 0 ? "Free" : formatGBP(shipping)}</span>
            </div>
            <div className="flex justify-between border-t border-sand pt-3 text-base font-medium">
              <span>Total (inc. VAT)</span>
              <span>{formatGBP(subtotalPence + shipping)}</span>
            </div>
          </div>

          {error && <p className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="btn w-full rounded-full bg-maroon text-white hover:bg-maroon-dark"
          >
            {submitting ? "Processing securely…" : `Place Order — ${formatGBP(subtotalPence + shipping)}`}
          </button>
          <p className="text-center text-[11px] text-muted">
            256-bit TLS encrypted · We never store card numbers · Prices verified server-side
          </p>
        </div>
      </aside>
    </form>
  );
}
