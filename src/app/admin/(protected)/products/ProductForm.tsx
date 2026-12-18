"use client";

import Image from "next/image";
import { useActionState, useState } from "react";
import { penceToPounds } from "@/lib/money";
import { SIZES } from "@/lib/site";
import { deleteProductAction, deleteProductImageAction, saveProductAction, type ActionState } from "../../actions";

type CategoryOpt = { id: string; name: string };
type ProductData = {
  id: string;
  name: string;
  slug: string;
  sku: string;
  categoryId: string;
  shortDescription: string | null;
  description: string | null;
  fabric: string | null;
  color: string | null;
  workType: string | null;
  careInstructions: string | null;
  videoUrl: string | null;
  pricePence: number;
  compareAtPence: number | null;
  stitchingFeePence: number;
  stock: number;
  sizes: string[];
  allowCustomStitching: boolean;
  isActive: boolean;
  isFeatured: boolean;
  metaTitle: string | null;
  metaDescription: string | null;
  images: { id: string; url: string }[];
};

const initial: ActionState = {};

export function ProductForm({ categories, product }: { categories: CategoryOpt[]; product?: ProductData }) {
  const [mode, setMode] = useState(
    !product ? "custom" : !product.allowCustomStitching ? "ready" : product.sizes.length ? "both" : "custom"
  );
  const [state, action, pending] = useActionState(saveProductAction, initial);

  return (
    <div className="space-y-6">
      <form action={action} className="admin-card p-6 space-y-6">
        {product && <input type="hidden" name="id" value={product.id} />}
        {state.error && <p className="rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{state.error}</p>}

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="label" htmlFor="p-name">Product Name *</label>
            <input id="p-name" name="name" required defaultValue={product?.name} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="p-slug">SEO URL Slug (auto if blank)</label>
            <input id="p-slug" name="slug" defaultValue={product?.slug} placeholder="jahan-ara" className="input font-mono text-sm" />
          </div>
          <div>
            <label className="label" htmlFor="p-sku">SKU *</label>
            <input id="p-sku" name="sku" required defaultValue={product?.sku} placeholder="AZ-PSS-001" className="input font-mono text-sm" />
          </div>
          <div>
            <label className="label" htmlFor="p-cat">Category *</label>
            <select id="p-cat" name="categoryId" required defaultValue={product?.categoryId} className="input">
              <option value="">Select category…</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <div>
            <label className="label" htmlFor="p-price">Price (GBP £) *</label>
            <input id="p-price" name="price" required defaultValue={product ? penceToPounds(product.pricePence) : ""} placeholder="185.00" className="input" />
          </div>
          <div>
            <label className="label" htmlFor="p-compare">Compare-At (£)</label>
            <input id="p-compare" name="compareAt" defaultValue={penceToPounds(product?.compareAtPence)} placeholder="Optional" className="input" />
          </div>
          <div>
            <label className="label" htmlFor="p-stock">Available units / order slots *</label>
            <input id="p-stock" name="stock" type="number" min="0" required defaultValue={product?.stock ?? 5} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="p-stitch">Custom Stitch Fee (£)</label>
            <input id="p-stitch" name="stitchingFee" disabled={mode === "ready"} defaultValue={product ? penceToPounds(product.stitchingFeePence) : "0.00"} className="input" />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="label" htmlFor="p-fabric">Fabric</label>
            <input id="p-fabric" name="fabric" defaultValue={product?.fabric ?? ""} placeholder="Pure Sheesha Silk" className="input" />
          </div>
          <div>
            <label className="label" htmlFor="p-color">Colour</label>
            <input id="p-color" name="color" defaultValue={product?.color ?? ""} placeholder="Emerald Green" className="input" />
          </div>
          <div>
            <label className="label" htmlFor="p-work">Work / Embellishment</label>
            <input id="p-work" name="workType" defaultValue={product?.workType ?? ""} placeholder="Dabka, sequins & pulse work" className="input" />
          </div>
        </div>

        <div>
          <label htmlFor="mode" className="label">Order options</label>
          <select id="mode" name="mode" className="input" value={mode} onChange={e => setMode(e.target.value)}>
            <option value="custom">Custom made only</option>
            <option value="ready">Ready to ship only</option>
            <option value="both">Custom made and ready to ship</option>
          </select>
          <fieldset disabled={mode === "custom"} hidden={mode === "custom"} className="mt-4">
          <legend className="label">Ready-to-ship sizes (select at least one)</legend>
          <div className="flex flex-wrap gap-3 pt-1 text-sm">
            {SIZES.map((s) => (
              <label key={s} className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  name="sizes"
                  value={s}
                  defaultChecked={product?.sizes.includes(s) ?? false}
                  className="accent-maroon"
                />
                <span>{s}</span>
              </label>
            ))}
          </div>
          </fieldset>
        </div>

        <div className="flex flex-wrap gap-6 text-sm border-y border-sand py-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" name="isActive" defaultChecked={product ? product.isActive : true} className="accent-maroon" />
            <span>Active (visible on store)</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" name="isFeatured" defaultChecked={product?.isFeatured ?? false} className="accent-maroon" />
            <span>Featured on homepage</span>
          </label>
        </div>

        <div>
          <label className="label" htmlFor="p-short">Short Description</label>
          <textarea id="p-short" name="shortDescription" rows={2} maxLength={500} defaultValue={product?.shortDescription ?? ""} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="p-desc">Full Description</label>
          <textarea id="p-desc" name="description" rows={4} maxLength={5000} defaultValue={product?.description ?? ""} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="p-care">Care Instructions (one bullet per line)</label>
          <textarea id="p-care" name="careInstructions" rows={3} defaultValue={product?.careInstructions ?? ""} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="p-video">YouTube Video URL (optional, https:// only)</label>
          <input id="p-video" name="videoUrl" defaultValue={product?.videoUrl ?? ""} placeholder="https://www.youtube.com/watch?v=..." className="input" />
        </div>

        <div className="grid gap-4 md:grid-cols-2 border-t border-sand pt-5">
          <div>
            <label className="label" htmlFor="p-mt">SEO Meta Title</label>
            <input id="p-mt" name="metaTitle" maxLength={120} defaultValue={product?.metaTitle ?? ""} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="p-md">SEO Meta Description</label>
            <input id="p-md" name="metaDescription" maxLength={300} defaultValue={product?.metaDescription ?? ""} className="input" />
          </div>
        </div>

        <div className="border-t border-sand pt-5">
          <label className="label" htmlFor="p-images">Upload Images (JPG, PNG, WebP, AVIF · max 5MB each · auto-optimised to WebP)</label>
          <input id="p-images" name="images" type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" className="input" />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button disabled={pending} className="btn bg-maroon text-white hover:bg-maroon-dark rounded">
            {pending ? "Saving…" : product ? "Save Changes" : "Create Product"}
          </button>
        </div>
      </form>

      {product && product.images.length > 0 && (
        <div className="admin-card p-6 space-y-4">
          <h2 className="font-display text-2xl">Current Images</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {product.images.map((img) => (
              <div key={img.id} className="space-y-2">
                <div className="relative aspect-[3/4] overflow-hidden rounded bg-sand">
                  <Image src={img.url} alt="" fill className="object-cover" />
                </div>
                <form action={deleteProductImageAction.bind(null, img.id, product.id)}>
                  <button type="submit" className="text-xs text-red-700 underline">Remove image</button>
                </form>
              </div>
            ))}
          </div>
        </div>
      )}

      {product && (
        <div className="admin-card p-6 border-red-200 flex items-center justify-between">
          <div>
            <h3 className="font-medium text-red-800">Delete Product</h3>
            <p className="text-xs text-muted">Permanently removes this product and its uploaded images.</p>
          </div>
          <form action={async () => { await deleteProductAction(product.id); }}>
            <button type="submit" className="btn border border-red-600 text-red-700 hover:bg-red-600 hover:text-white rounded">
              Delete
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
