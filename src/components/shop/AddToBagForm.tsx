"use client";

import Link from "next/link";
import { useState } from "react";
import { formatGBP } from "@/lib/money";
import { CUSTOM_SIZE, SHIRT_MEASUREMENTS, TROUSER_MEASUREMENTS, site } from "@/lib/site";
import { useCart, type Measurements } from "./CartProvider";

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
};

export function AddToBagForm({ product }: Props) {
  const { add } = useCart();
  const initialSize = product.allowCustomStitching ? CUSTOM_SIZE : product.sizes[0];
  const [wearerName, setWearerName] = useState("");
  const [size, setSize] = useState<string | null>(initialSize ?? null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [m, setM] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState("");

  const isCustom = size === CUSTOM_SIZE;
  const effectivePrice = product.pricePence + (isCustom ? product.stitchingFeePence : 0);
  const outOfStock = product.stock <= 0 || !initialSize;

  const setField = (k: string, v: string) => setM((prev) => ({ ...prev, [k]: v }));

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (outOfStock) return;
    if (!size) {
      setError("Please select a size or custom stitching.");
      return;
    }

    let measurements: Measurements | null = null;
    if (isCustom) {
      if (!wearerName.trim()) return setError("Enter the name for this dress.");
      measurements = { wearerName: wearerName.trim() };
      for (const [k, label] of [...SHIRT_MEASUREMENTS, ...TROUSER_MEASUREMENTS]) {
        const val = parseFloat(m[k] || "");
        if (!Number.isFinite(val) || val < 1 || val > 80) {
          setError(`Please enter a valid inch measurement (1–80) for ${label}.`);
          return;
        }
        measurements[k] = val;
      }
      if (notes.trim()) measurements.notes = notes.trim().slice(0, 500);
    }

    add({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.image,
      pricePence: effectivePrice,
      size,
      measurements,
      quantity: qty,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 3000);
  };

  const whatsappText = () => {
    const lines = [`Hello Aiza by Liyaana, I would like to enquire about / order *${product.name}* (${formatGBP(effectivePrice)}).`];
    if (size) lines.push(`Size: ${size}`);
    if (isCustom) {
      if (wearerName.trim()) lines.push("Made for: " + wearerName.trim());
      const filled = [...SHIRT_MEASUREMENTS, ...TROUSER_MEASUREMENTS].filter(([k]) => m[k]).map(([k, label]) => `${label}: ${m[k]}"`);
      if (filled.length) lines.push("Measurements: " + filled.join(", "));
      if (notes.trim()) lines.push(`Notes: ${notes.trim()}`);
    }
    return `${site.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`;
  };

  return (
    <form onSubmit={handleAdd} className="space-y-6">
      <fieldset className="space-y-3">
        <legend className="label">Order options</legend>
        <div className="flex flex-wrap gap-2">
          {product.allowCustomStitching && (
            <button type="button" aria-pressed={isCustom}
              className="rounded-full border border-maroon px-5 py-3 text-sm text-maroon aria-pressed:bg-maroon aria-pressed:text-white"
              onClick={() => { setSize(CUSTOM_SIZE); setError(null); setAdded(false); }}>
              Custom made{product.sizes.length > 0 && product.stitchingFeePence > 0 && " (+" + formatGBP(product.stitchingFeePence) + ")"}
            </button>
          )}
          {product.sizes.length > 0 && (
            <button type="button" aria-pressed={!isCustom}
              className="rounded-full border border-maroon px-5 py-3 text-sm text-maroon aria-pressed:bg-maroon aria-pressed:text-white"
              onClick={() => { if (isCustom) setSize(product.sizes[0]); setError(null); setAdded(false); }}>
              Ready to ship
            </button>
          )}
        </div>
        <Link href="/size-guide" className="inline-block text-sm underline underline-offset-4">
          {isCustom ? "How to take your measurements" : "Size guide"}
        </Link>
        {!isCustom && (
          <div className="flex flex-wrap gap-2">
            {product.sizes.map(opt => (
              <button key={opt} type="button" aria-pressed={size === opt}
                className="border border-sand px-4 py-2 text-sm aria-pressed:bg-ink aria-pressed:text-white"
                onClick={() => { setSize(opt); setAdded(false); }}>{opt}</button>
            ))}
          </div>
        )}
      </fieldset>

      {isCustom && (
        <div className="rounded-lg border border-sand bg-ivory p-5 space-y-5">
          <div>
            <h3 className="font-display text-xl">Custom Measurements (Inches)</h3>
            <p className="text-xs text-muted mt-1">
              Made to your exact fit. Please note: bespoke / custom-stitched garments are non-refundable under UK
              Consumer Contracts Regulations unless faulty.
            </p>
          </div>

          <div>
            <label className="label" htmlFor="wearer">Who is this dress for? *</label>
            <input id="wearer" className="input" placeholder="Full name" maxLength={100} required
              value={wearerName} onChange={e => setWearerName(e.target.value)} />
            <p className="mt-2 text-xs text-muted">We collect your email, phone and delivery address at checkout.</p>
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-widest font-medium text-maroon mb-3">Shirt Measurements</h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {SHIRT_MEASUREMENTS.map(([k, label]) => (
                <label key={k} className="block">
                  <span className="block text-[11px] text-muted mb-1">{label} *</span>
                  <input
                    type="number"
                    step="0.25"
                    min="1"
                    max="80"
                    required={isCustom}
                    value={m[k] || ""}
                    onChange={(e) => setField(k, e.target.value)}
                    placeholder="in"
                    className="input !py-2 text-sm"
                  />
                </label>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-widest font-medium text-maroon mb-3">Trouser Measurements</h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {TROUSER_MEASUREMENTS.map(([k, label]) => (
                <label key={k} className="block">
                  <span className="block text-[11px] text-muted mb-1">{label} *</span>
                  <input
                    type="number"
                    step="0.25"
                    min="1"
                    max="80"
                    required={isCustom}
                    value={m[k] || ""}
                    onChange={(e) => setField(k, e.target.value)}
                    placeholder="in"
                    className="input !py-2 text-sm"
                  />
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="label" htmlFor="stitch-notes">Additional Notes (Optional)</label>
            <textarea
              id="stitch-notes"
              rows={2}
              maxLength={500}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Fitting, modesty, neckline, or stitching instructions"
              className="input text-sm"
            />
          </div>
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
          <span className="w-10 text-center text-sm" aria-live="polite">{qty}</span>
          <button
            type="button"
            className="px-3 py-2.5 text-lg hover:bg-sand"
            aria-label="Increase quantity"
            onClick={() => setQty((q) => Math.min(Math.min(10, Math.max(1, product.stock)), q + 1))}
          >
            +
          </button>
        </div>

        <button
          type="submit"
          disabled={outOfStock}
          className="btn min-w-[min(100%,15rem)] flex-1 rounded-full bg-maroon text-white hover:bg-maroon-dark"
        >
          {outOfStock ? "Sold Out" : `${isCustom ? "Add custom order to bag" : "Add ready-to-ship dress to bag"} — ${formatGBP(effectivePrice * qty)}`}
        </button>
      </div>

      {error && <p className="field-error">{error}</p>}
      {added && (
        <div className="flex items-center justify-between border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <span>Added to your bag.</span>
          <Link href="/cart" className="font-medium underline">View bag &amp; checkout →</Link>
        </div>
      )}

      <a
        href={whatsappText()}
        target="_blank"
        rel="noopener noreferrer"
        className="btn w-full rounded-full border border-[#1f8a4c] text-[#1f8a4c] hover:bg-[#1f8a4c] hover:text-white"
      >
        Enquire / Order via WhatsApp
      </a>
    </form>
  );
}
