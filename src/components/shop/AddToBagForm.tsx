"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { placeOrder } from "@/app/actions/shop";
import { formatGBP } from "@/lib/money";
import { COUNTRIES, CUSTOM_SIZE, SHIRT_MEASUREMENTS, TROUSER_MEASUREMENTS, site } from "@/lib/site";
import { useCart, type Measurements } from "./CartProvider";

type Method = { id: "STRIPE" | "PAYPAL" | "BANK_TRANSFER" | "COD"; label: string; description: string };

type Props = {
  product: {
    id: string;
    slug: string;
    name: string;
    image: string;
    pricePence: number;
    stock: number;
    sizes: string[];
    allowCustomStitching: boolean;
    stitchingFeePence: number;
  };
  paymentMethods: Method[];
  shippingConfig: {
    ukPence: number;
    intlPence: number;
    freeThresholdPence: number;
    codFeePence: number;
  };
};

export function AddToBagForm({ product, paymentMethods, shippingConfig }: Props) {
  const { add } = useCart();
  const initialSize = product.allowCustomStitching ? CUSTOM_SIZE : product.sizes[0];
  const [size, setSize] = useState<string | null>(initialSize ?? null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Booking drawer / modal state (opens only when user clicks "Book This Custom Dress")
  const [bookingOpen, setBookingOpen] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [wearerName, setWearerName] = useState("");
  const [m, setM] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState("");

  // Direct booking customer info & checkout state (Step 2)
  const [country, setCountry] = useState("GB");
  const [method, setMethod] = useState<Method["id"]>(paymentMethods[0]?.id ?? "COD");
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const isCustom = size === CUSTOM_SIZE;
  const effectivePrice = product.pricePence + (isCustom ? product.stitchingFeePence : 0);
  const outOfStock = product.stock <= 0 || !initialSize;

  useEffect(() => {
    if (!bookingOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBookingOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [bookingOpen]);

  const setField = (k: string, v: string) => setM((prev) => ({ ...prev, [k]: v }));

  const validateMeasurements = (): Measurements | null => {
    if (!wearerName.trim()) {
      setError("Please enter who this custom dress is being stitched for.");
      return null;
    }
    const built: Measurements = { wearerName: wearerName.trim() };
    for (const [k, label] of [...SHIRT_MEASUREMENTS, ...TROUSER_MEASUREMENTS]) {
      const val = parseFloat(m[k] || "");
      if (!Number.isFinite(val) || val < 1 || val > 80) {
        setError(`Please enter a valid inch measurement (1–80) for ${label}.`);
        return null;
      }
      built[k] = val;
    }
    if (notes.trim()) built.notes = notes.trim().slice(0, 500);
    return built;
  };

  // Ready-to-ship standard size Add to Bag
  const handleReadyAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (outOfStock || isCustom) return;
    if (!size) {
      setError("Please select a ready-to-ship size.");
      return;
    }
    add({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.image,
      pricePence: effectivePrice,
      size,
      measurements: null,
      quantity: qty,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 3500);
  };

  // Inside modal: option to add custom dress to shopping bag
  const handleAddCustomToBag = () => {
    setError(null);
    const measurements = validateMeasurements();
    if (!measurements) return;
    add({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.image,
      pricePence: effectivePrice,
      size: CUSTOM_SIZE,
      measurements,
      quantity: qty,
    });
    setBookingOpen(false);
    setAdded(true);
    setTimeout(() => setAdded(false), 4000);
  };

  // Inside modal Step 1 -> Step 2
  const handleContinueToDetails = () => {
    setError(null);
    const measurements = validateMeasurements();
    if (!measurements) return;
    setStep(2);
  };

  // Inside modal Step 2: Direct Place Order
  const handleDirectPlaceOrder = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    const measurements = validateMeasurements();
    if (!measurements) {
      setStep(1);
      return;
    }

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
      items: [
        {
          productId: product.id,
          size: CUSTOM_SIZE,
          quantity: qty,
          measurements,
        },
      ],
    };

    try {
      const res = await placeOrder(payload);
      if (!res.ok) {
        setError(res.error || "Unable to place order. Please check your details.");
        if (res.fieldErrors) setFieldErrors(res.fieldErrors);
        setSubmitting(false);
        return;
      }
      if (res.redirectUrl) {
        window.location.assign(res.redirectUrl);
      }
    } catch {
      setError("A network error occurred. Please try again.");
      setSubmitting(false);
    }
  };

  const whatsappText = () => {
    const lines = [
      `Hello Aiza by Liyaana, I would like to book / enquire about *${product.name}* (${formatGBP(effectivePrice)}).`,
    ];
    if (size) lines.push(`Option: ${size}`);
    if (isCustom) {
      if (wearerName.trim()) lines.push("Made for: " + wearerName.trim());
      const filled = [...SHIRT_MEASUREMENTS, ...TROUSER_MEASUREMENTS]
        .filter(([k]) => m[k])
        .map(([k, label]) => `${label}: ${m[k]}"`);
      if (filled.length) lines.push("Measurements: " + filled.join(", "));
      if (notes.trim()) lines.push(`Notes: ${notes.trim()}`);
    }
    return `${site.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`;
  };

  const itemSubtotal = effectivePrice * qty;
  const shippingPence =
    (country === "GB"
      ? itemSubtotal >= shippingConfig.freeThresholdPence
        ? 0
        : shippingConfig.ukPence
      : shippingConfig.intlPence) + (method === "COD" ? shippingConfig.codFeePence : 0);
  const visibleMethods = paymentMethods.filter((pm) => (pm.id === "COD" ? country === "GB" : true));
  const fErr = (k: string) => fieldErrors[k] && <p className="field-error">{fieldErrors[k]}</p>;

  return (
    <div className="space-y-6">
      <form onSubmit={handleReadyAdd} className="space-y-6">
        {product.sizes.length > 0 && product.allowCustomStitching && (
          <fieldset className="space-y-3">
            <legend className="label">Tailoring &amp; Fit Option</legend>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={isCustom}
                className="rounded-full border border-maroon px-5 py-2.5 text-xs uppercase tracking-wider text-maroon aria-pressed:bg-maroon aria-pressed:text-white transition"
                onClick={() => {
                  setSize(CUSTOM_SIZE);
                  setError(null);
                  setAdded(false);
                }}
              >
                Bespoke Custom-Stitched
                {product.stitchingFeePence > 0 && ` (+${formatGBP(product.stitchingFeePence)})`}
              </button>
              <button
                type="button"
                aria-pressed={!isCustom}
                className="rounded-full border border-maroon px-5 py-2.5 text-xs uppercase tracking-wider text-maroon aria-pressed:bg-maroon aria-pressed:text-white transition"
                onClick={() => {
                  if (isCustom) setSize(product.sizes[0]);
                  setError(null);
                  setAdded(false);
                }}
              >
                Ready to Ship (UK Stock)
              </button>
            </div>
          </fieldset>
        )}

        {!isCustom && product.sizes.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="label !mb-0">Select UK Standard Size</span>
              <Link href="/size-guide" className="text-xs underline text-muted hover:text-maroon">
                UK Size Guide
              </Link>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={size === opt}
                  className="border border-sand px-4 py-2 text-sm aria-pressed:bg-ink aria-pressed:text-white"
                  onClick={() => {
                    setSize(opt);
                    setAdded(false);
                  }}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {isCustom && (
          <div className="rounded-lg border border-gold/40 bg-ivory p-4 text-sm space-y-1.5">
            <p className="font-medium text-ink">
              Handcrafted in Pakistan · Dispatched &amp; Quality-Checked in Manchester, UK
            </p>
            <p className="text-xs text-muted leading-relaxed">
              Click <strong>Book This Custom Dress</strong> below to enter your shirt &amp; trouser measurements in
              inches, add your styling or modesty preferences, and place your bespoke order directly.{" "}
              <Link href="/size-guide" className="underline text-maroon">
                How to measure →
              </Link>
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center border border-[#d8d2c8]">
            <button
              type="button"
              className="px-3 py-2.5 text-lg hover:bg-sand"
              aria-label="Decrease quantity"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
            >
              −
            </button>
            <span className="w-10 text-center text-sm" aria-live="polite">
              {qty}
            </span>
            <button
              type="button"
              className="px-3 py-2.5 text-lg hover:bg-sand"
              aria-label="Increase quantity"
              onClick={() => setQty((q) => Math.min(Math.min(10, Math.max(1, product.stock)), q + 1))}
            >
              +
            </button>
          </div>

          {isCustom ? (
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => {
                setError(null);
                setStep(1);
                setBookingOpen(true);
              }}
              className="btn min-w-[min(100%,16rem)] flex-1 rounded-full bg-maroon text-white hover:bg-maroon-dark shadow-sm"
            >
              {outOfStock ? "Sold Out" : `Book This Custom Dress — ${formatGBP(effectivePrice * qty)}`}
            </button>
          ) : (
            <button
              type="submit"
              disabled={outOfStock}
              className="btn min-w-[min(100%,16rem)] flex-1 rounded-full bg-maroon text-white hover:bg-maroon-dark"
            >
              {outOfStock ? "Sold Out" : `Add Ready-to-Ship Dress — ${formatGBP(effectivePrice * qty)}`}
            </button>
          )}
        </div>

        {!bookingOpen && error && <p className="field-error">{error}</p>}
        {added && (
          <div className="flex items-center justify-between border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            <span>Custom dress &amp; measurements saved to your bag.</span>
            <Link href="/cart" className="font-medium underline">
              View bag &amp; checkout →
            </Link>
          </div>
        )}

        <a
          href={whatsappText()}
          target="_blank"
          rel="noopener noreferrer"
          className="btn w-full rounded-full border border-[#1f8a4c] text-[#1f8a4c] hover:bg-[#1f8a4c] hover:text-white"
        >
          Book or Enquire via WhatsApp (Manchester Team)
        </a>
      </form>

      {/* Bespoke Custom Dress Booking Modal (Measurements -> Delivery Info -> Place Order) */}
      {bookingOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="custom-booking-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-6 overflow-y-auto"
        >
          <div className="relative my-auto w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-xl bg-white shadow-2xl border border-sand">
            {/* Sticky Modal Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-sand bg-ivory px-6 py-4">
              <div>
                <p className="eyebrow !text-[10px]">
                  Step {step} of 2 · {step === 1 ? "Custom Measurements" : "Delivery & Place Order"}
                </p>
                <h2 id="custom-booking-title" className="font-display text-2xl text-maroon">
                  Book Custom Dress: {product.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setBookingOpen(false)}
                aria-label="Close booking form"
                className="rounded-full border border-sand bg-white px-3 py-1.5 text-xs uppercase tracking-wider hover:border-ink"
              >
                ✕ Close
              </button>
            </div>

            {step === 1 ? (
              <div className="p-6 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-ivory p-4 border border-sand text-xs">
                  <span>
                    <strong>{product.name}</strong> × {qty} · Bespoke Custom-Stitched ({formatGBP(itemSubtotal)})
                  </span>
                  <Link href="/size-guide" target="_blank" className="text-maroon underline font-medium">
                    Open Measurement Guide ↗
                  </Link>
                </div>

                <div>
                  <label className="label" htmlFor="modal-wearer">
                    Who is this dress being stitched for? (Full Name) *
                  </label>
                  <input
                    id="modal-wearer"
                    className="input"
                    placeholder="e.g. Ayesha Khan"
                    maxLength={100}
                    value={wearerName}
                    onChange={(e) => setWearerName(e.target.value)}
                  />
                </div>

                <div>
                  <h3 className="text-xs uppercase tracking-widest font-semibold text-maroon mb-3">
                    1. Shirt / Kameez Measurements (Inches)
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {SHIRT_MEASUREMENTS.map(([k, label]) => (
                      <label key={k} className="block">
                        <span className="block text-[11px] text-muted mb-1">{label} *</span>
                        <input
                          type="number"
                          step="0.25"
                          min="1"
                          max="80"
                          value={m[k] || ""}
                          onChange={(e) => setField(k, e.target.value)}
                          placeholder="inches"
                          className="input !py-2 text-sm"
                        />
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs uppercase tracking-widest font-semibold text-maroon mb-3">
                    2. Trouser Measurements (Inches)
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {TROUSER_MEASUREMENTS.map(([k, label]) => (
                      <label key={k} className="block">
                        <span className="block text-[11px] text-muted mb-1">{label} *</span>
                        <input
                          type="number"
                          step="0.25"
                          min="1"
                          max="80"
                          value={m[k] || ""}
                          onChange={(e) => setField(k, e.target.value)}
                          placeholder="inches"
                          className="input !py-2 text-sm"
                        />
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="label" htmlFor="modal-notes">
                    3. Styling, Modesty or Fitting Instructions (Optional)
                  </label>
                  <textarea
                    id="modal-notes"
                    rows={2}
                    maxLength={500}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Neckline depth, sleeve lining, side-slit height, or occasion date if urgent"
                    className="input text-sm"
                  />
                </div>

                <p className="text-[11px] text-muted leading-relaxed">
                  Crafted to order by our master artisans in Pakistan and dispatched to your UK address from Manchester.
                  Under UK Consumer Contracts Regulations 2013, bespoke custom-stitched garments are non-refundable for
                  change of mind unless faulty.
                </p>

                {error && (
                  <p className="rounded border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800">{error}</p>
                )}

                <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-sand">
                  <button
                    type="button"
                    onClick={handleContinueToDetails}
                    className="btn flex-1 rounded-full bg-maroon text-white hover:bg-maroon-dark"
                  >
                    Continue to Delivery &amp; Place Order →
                  </button>
                  <button
                    type="button"
                    onClick={handleAddCustomToBag}
                    className="btn rounded-full border border-ink text-ink hover:bg-ink hover:text-white"
                  >
                    Save to Bag &amp; Keep Shopping
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleDirectPlaceOrder} className="p-6 space-y-6">
                <div className="flex items-center justify-between rounded-lg bg-ivory p-4 border border-sand text-xs">
                  <div>
                    <p className="font-medium text-sm text-ink">
                      {product.name} × {qty} — Made for {wearerName}
                    </p>
                    <p className="text-muted mt-0.5">All 17 custom shirt &amp; trouser measurements attached ✓</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setStep(1);
                    }}
                    className="text-maroon underline font-medium"
                  >
                    ← Edit Measurements
                  </button>
                </div>

                <div className="space-y-4">
                  <h3 className="font-display text-xl border-b border-sand pb-1.5">Your Contact &amp; UK Delivery Information</h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="label" htmlFor="b-firstName">First Name *</label>
                      <input id="b-firstName" name="firstName" required autoComplete="given-name" className="input" />
                      {fErr("firstName")}
                    </div>
                    <div>
                      <label className="label" htmlFor="b-lastName">Last Name *</label>
                      <input id="b-lastName" name="lastName" required autoComplete="family-name" className="input" />
                      {fErr("lastName")}
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="label" htmlFor="b-email">Email Address *</label>
                      <input id="b-email" name="email" type="email" required autoComplete="email" className="input" />
                      {fErr("email")}
                    </div>
                    <div>
                      <label className="label" htmlFor="b-phone">Phone / WhatsApp Number *</label>
                      <input id="b-phone" name="phone" type="tel" required autoComplete="tel" placeholder="+44 7..." className="input" />
                      {fErr("phone")}
                    </div>
                  </div>
                  <div>
                    <label className="label" htmlFor="b-addr1">Delivery Address Line 1 *</label>
                    <input id="b-addr1" name="addressLine1" required autoComplete="address-line1" className="input" />
                    {fErr("addressLine1")}
                  </div>
                  <div>
                    <label className="label" htmlFor="b-addr2">Address Line 2 (Optional)</label>
                    <input id="b-addr2" name="addressLine2" autoComplete="address-line2" className="input" />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="label" htmlFor="b-city">Town / City *</label>
                      <input id="b-city" name="city" required autoComplete="address-level2" className="input" />
                      {fErr("city")}
                    </div>
                    <div>
                      <label className="label" htmlFor="b-postcode">Postcode *</label>
                      <input id="b-postcode" name="postcode" required autoComplete="postal-code" placeholder="M1 1AE" className="input" />
                      {fErr("postcode")}
                    </div>
                    <div>
                      <label className="label" htmlFor="b-country">Country *</label>
                      <select
                        id="b-country"
                        name="country"
                        value={country}
                        onChange={(e) => {
                          const next = e.target.value;
                          setCountry(next);
                          if (next !== "GB" && method === "COD") {
                            const fallback = paymentMethods.find((pm) => pm.id !== "COD");
                            if (fallback) setMethod(fallback.id);
                          }
                        }}
                        className="input"
                      >
                        {COUNTRIES.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <input type="hidden" name="county" value="" />
                  <div>
                    <label className="label" htmlFor="b-note">Delivery / Event Date Note (Optional)</label>
                    <input
                      id="b-note"
                      name="customerNote"
                      maxLength={500}
                      placeholder="e.g. Needed for wedding on 25th next month"
                      className="input"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="font-display text-xl border-b border-sand pb-1.5">Payment Method</h3>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {visibleMethods.map((pm) => (
                      <label
                        key={pm.id}
                        className={`flex items-start gap-2.5 border p-3 cursor-pointer text-xs transition ${
                          method === pm.id ? "border-maroon bg-ivory" : "border-[#d8d2c8]"
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={pm.id}
                          checked={method === pm.id}
                          onChange={() => setMethod(pm.id)}
                          className="mt-0.5 accent-maroon"
                        />
                        <span>
                          <span className="block font-medium text-ink">{pm.label}</span>
                          <span className="block text-muted mt-0.5">{pm.description}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                  {fErr("paymentMethod")}
                </div>

                <div className="rounded-lg border border-sand bg-ivory p-4 space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted">Bespoke Dress Subtotal</span>
                    <span>{formatGBP(itemSubtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Tracked Delivery</span>
                    <span>{shippingPence === 0 ? "Free" : formatGBP(shippingPence)}</span>
                  </div>
                  <div className="flex justify-between border-t border-sand pt-2 font-semibold text-base">
                    <span>Total to Pay (inc. VAT)</span>
                    <span className="text-maroon">{formatGBP(itemSubtotal + shippingPence)}</span>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input type="checkbox" name="acceptTerms" required className="mt-0.5 accent-maroon" />
                    <span>
                      I agree to the{" "}
                      <Link href="/terms-and-conditions" target="_blank" className="underline text-maroon">
                        Terms &amp; Conditions
                      </Link>{" "}
                      and{" "}
                      <Link href="/returns-and-refunds" target="_blank" className="underline text-maroon">
                        Returns Policy
                      </Link>
                      , and confirm my custom measurements are accurate. *
                    </span>
                  </label>
                  {fErr("acceptTerms")}
                  <label className="flex items-start gap-2.5 cursor-pointer text-muted">
                    <input type="checkbox" name="marketingOptIn" className="mt-0.5 accent-maroon" />
                    <span>Optional: receive early access to new Pakistani silk collections &amp; private UK edits.</span>
                  </label>
                </div>

                {error && (
                  <p className="rounded border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">{error}</p>
                )}

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn flex-1 rounded-full bg-maroon text-white hover:bg-maroon-dark"
                  >
                    {submitting
                      ? "Placing Your Custom Order…"
                      : `Confirm & Place Custom Order — ${formatGBP(itemSubtotal + shippingPence)}`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="btn rounded-full border border-sand text-muted hover:text-ink"
                  >
                    Back
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
