"use client";

import Image from "next/image";
import { useActionState, useState } from "react";
import type { MediaLibraryItem } from "@/lib/media-library";
import { penceToPounds } from "@/lib/money";
import { SIZES } from "@/lib/site";
import {
  deleteProductAction,
  deleteProductImageAction,
  saveProductAction,
  setMainProductImageAction,
  type ActionState,
} from "../../actions";

type CategoryOpt = { id: string; name: string };
export type ProductFaqRow = { q: string; a: string };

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
  faqs: ProductFaqRow[];
  images: { id: string; url: string }[];
};

const initial: ActionState = {};

export function ProductForm({
  categories,
  mediaLibrary,
  product,
}: {
  categories: CategoryOpt[];
  mediaLibrary: MediaLibraryItem[];
  product?: ProductData;
}) {
  const [mode, setMode] = useState(
    !product ? "custom" : !product.allowCustomStitching ? "ready" : product.sizes.length ? "both" : "custom",
  );
  const [state, action, pending] = useActionState(saveProductAction, initial);

  // Dynamic FAQ editor state
  const [faqs, setFaqs] = useState<ProductFaqRow[]>(product?.faqs && product.faqs.length > 0 ? product.faqs : []);

  // Website Gallery Picker state
  const [pickerTarget, setPickerTarget] = useState<"main" | "gallery" | null>(null);
  const [libraryFilter, setLibraryFilter] = useState("");
  const [selectedMainLibraryUrl, setSelectedMainLibraryUrl] = useState<string>("");
  const [selectedGalleryLibraryUrls, setSelectedGalleryLibraryUrls] = useState<string[]>([]);

  const addFaq = () => setFaqs((prev) => [...prev, { q: "", a: "" }]);
  const updateFaq = (idx: number, field: "q" | "a", value: string) =>
    setFaqs((prev) => prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item)));
  const removeFaq = (idx: number) => setFaqs((prev) => prev.filter((_, i) => i !== idx));

  const loadStarterFaqs = () => {
    const pName = product?.name || "this dress";
    setFaqs([
      {
        q: `Is ${pName} authentically made in Pakistan and delivered in the UK?`,
        a: `Yes — ${pName} is handcrafted in Pakistan by master artisans and dispatched from our Manchester, UK studio with tracked UK courier delivery.`,
      },
      {
        q: `How do I order ${pName} custom-stitched to my measurements?`,
        a: `Click 'Book This Custom Dress' on the product page, enter your shirt and trouser measurements in inches along with any modesty or sleeve notes, and complete your UK order online.`,
      },
      {
        q: `How long does custom tailoring and UK delivery take?`,
        a: `Bespoke hand-embellished suits typically take 2 to 4 weeks for Pakistani handwork, tailoring, Manchester quality check, and tracked UK delivery.`,
      },
    ]);
  };

  const toggleGalleryPick = (url: string) => {
    setSelectedGalleryLibraryUrls((prev) => (prev.includes(url) ? prev.filter((u) => u !== url) : [...prev, url]));
  };

  const filteredLibrary = mediaLibrary.filter(
    (item) =>
      !libraryFilter.trim() ||
      item.label.toLowerCase().includes(libraryFilter.trim().toLowerCase()) ||
      item.url.toLowerCase().includes(libraryFilter.trim().toLowerCase()),
  );

  const currentMainImage = selectedMainLibraryUrl || product?.images[0]?.url || null;

  return (
    <div className="space-y-6">
      <form action={action} className="admin-card p-6 space-y-6">
        {product && <input type="hidden" name="id" value={product.id} />}
        {state.error && (
          <p className="rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{state.error}</p>
        )}

        {/* Basic Product Details */}
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="label" htmlFor="p-name">
              Product Name *
            </label>
            <input id="p-name" name="name" required defaultValue={product?.name} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="p-slug">
              SEO URL Slug (auto if blank)
            </label>
            <input
              id="p-slug"
              name="slug"
              defaultValue={product?.slug}
              placeholder="jahan-ara"
              className="input font-mono text-sm"
            />
          </div>
          <div>
            <label className="label" htmlFor="p-sku">
              SKU *
            </label>
            <input
              id="p-sku"
              name="sku"
              required
              defaultValue={product?.sku}
              placeholder="AZ-PSS-001"
              className="input font-mono text-sm"
            />
          </div>
          <div>
            <label className="label" htmlFor="p-cat">
              Category *
            </label>
            <select id="p-cat" name="categoryId" required defaultValue={product?.categoryId} className="input">
              <option value="">Select category…</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <div>
            <label className="label" htmlFor="p-price">
              Price (GBP £) *
            </label>
            <input
              id="p-price"
              name="price"
              required
              defaultValue={product ? penceToPounds(product.pricePence) : ""}
              placeholder="185.00"
              className="input"
            />
          </div>
          <div>
            <label className="label" htmlFor="p-compare">
              Compare-At (£)
            </label>
            <input
              id="p-compare"
              name="compareAt"
              defaultValue={penceToPounds(product?.compareAtPence)}
              placeholder="Optional"
              className="input"
            />
          </div>
          <div>
            <label className="label" htmlFor="p-stock">
              Available units / order slots *
            </label>
            <input
              id="p-stock"
              name="stock"
              type="number"
              min="0"
              required
              defaultValue={product?.stock ?? 5}
              className="input"
            />
          </div>
          <div>
            <label className="label" htmlFor="p-stitch">
              Custom Stitch Fee (£)
            </label>
            <input
              id="p-stitch"
              name="stitchingFee"
              disabled={mode === "ready"}
              defaultValue={product ? penceToPounds(product.stitchingFeePence) : "0.00"}
              className="input"
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="label" htmlFor="p-fabric">
              Fabric
            </label>
            <input
              id="p-fabric"
              name="fabric"
              defaultValue={product?.fabric ?? ""}
              placeholder="Pure Sheesha Silk"
              className="input"
            />
          </div>
          <div>
            <label className="label" htmlFor="p-color">
              Colour
            </label>
            <input
              id="p-color"
              name="color"
              defaultValue={product?.color ?? ""}
              placeholder="Emerald Green"
              className="input"
            />
          </div>
          <div>
            <label className="label" htmlFor="p-work">
              Work / Embellishment
            </label>
            <input
              id="p-work"
              name="workType"
              defaultValue={product?.workType ?? ""}
              placeholder="Dabka, sequins & pulse work"
              className="input"
            />
          </div>
        </div>

        <div>
          <label htmlFor="mode" className="label">
            Order options
          </label>
          <select id="mode" name="mode" className="input" value={mode} onChange={(e) => setMode(e.target.value)}>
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
            <input
              type="checkbox"
              name="isActive"
              defaultChecked={product ? product.isActive : true}
              className="accent-maroon"
            />
            <span>Active (visible on store)</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              name="isFeatured"
              defaultChecked={product?.isFeatured ?? false}
              className="accent-maroon"
            />
            <span>Featured on homepage</span>
          </label>
        </div>

        {/* Images: 1 Main Cover Image + Gallery Images (Upload OR Pick from Website Gallery) */}
        <div className="border-t border-sand pt-6 space-y-6">
          <div>
            <h2 className="font-display text-2xl text-maroon">Product Images (Main Cover &amp; Gallery)</h2>
            <p className="text-xs text-muted mt-1">
              Upload new photos from your computer (JPG, PNG, WebP, AVIF up to 5MB each — auto-optimised to WebP) OR
              select existing photos from your Website Gallery.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* 1. Main Image Box */}
            <div className="rounded-lg border border-sand bg-ivory p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="badge bg-maroon text-white">1. Main Product Image</span>
                  <p className="text-xs text-muted mt-1">Primary cover photo shown on shop cards &amp; product top.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPickerTarget("main")}
                  className="btn btn-outline !px-3 !py-1.5 rounded text-xs"
                >
                  Choose from Website Gallery
                </button>
              </div>

              <div>
                <label className="label" htmlFor="p-main-file">
                  Upload New Main Image from Device
                </label>
                <input
                  id="p-main-file"
                  name="mainImageFile"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={() => setSelectedMainLibraryUrl("")}
                  className="input text-xs"
                />
              </div>

              <input type="hidden" name="mainGalleryUrl" value={selectedMainLibraryUrl} />

              {currentMainImage && (
                <div className="flex items-center gap-3 pt-1">
                  <div className="relative h-24 w-20 overflow-hidden rounded border border-maroon bg-sand flex-none">
                    <Image src={currentMainImage} alt="Main preview" fill sizes="80px" className="object-cover object-top" />
                  </div>
                  <div className="text-xs space-y-1">
                    <p className="font-medium text-ink">
                      {selectedMainLibraryUrl ? "Selected from Website Gallery:" : "Current Main Image:"}
                    </p>
                    <p className="font-mono text-[11px] text-muted break-all">{currentMainImage}</p>
                    {selectedMainLibraryUrl && (
                      <button
                        type="button"
                        onClick={() => setSelectedMainLibraryUrl("")}
                        className="text-red-700 underline"
                      >
                        Clear gallery selection
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* 2. Additional Gallery Images Box */}
            <div className="rounded-lg border border-sand bg-ivory p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="badge bg-ink text-white">2. Gallery Images</span>
                  <p className="text-xs text-muted mt-1">Additional angles, back view, embroidery &amp; dupatta close-ups.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPickerTarget("gallery")}
                  className="btn btn-outline !px-3 !py-1.5 rounded text-xs"
                >
                  Select from Website Gallery
                </button>
              </div>

              <div>
                <label className="label" htmlFor="p-gallery-files">
                  Upload Multiple Gallery Images from Device
                </label>
                <input
                  id="p-gallery-files"
                  name="galleryFiles"
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="input text-xs"
                />
              </div>

              {selectedGalleryLibraryUrls.map((u) => (
                <input key={u} type="hidden" name="galleryLibraryUrls" value={u} />
              ))}

              {selectedGalleryLibraryUrls.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium">
                      {selectedGalleryLibraryUrls.length} gallery image(s) picked from library:
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedGalleryLibraryUrls([])}
                      className="text-red-700 underline"
                    >
                      Clear all
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedGalleryLibraryUrls.map((url) => (
                      <div key={url} className="relative h-16 w-14 overflow-hidden rounded border border-sand bg-sand group">
                        <Image src={url} alt="" fill sizes="56px" className="object-cover object-top" />
                        <button
                          type="button"
                          onClick={() => toggleGalleryPick(url)}
                          aria-label="Remove picked image"
                          className="absolute right-0.5 top-0.5 rounded bg-black/75 px-1 text-[10px] text-white"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Descriptions & Video */}
        <div className="border-t border-sand pt-6 space-y-4">
          <div>
            <label className="label" htmlFor="p-short">
              Short Description
            </label>
            <textarea
              id="p-short"
              name="shortDescription"
              rows={2}
              maxLength={500}
              defaultValue={product?.shortDescription ?? ""}
              className="input"
            />
          </div>
          <div>
            <label className="label" htmlFor="p-desc">
              Full Description
            </label>
            <textarea
              id="p-desc"
              name="description"
              rows={4}
              maxLength={5000}
              defaultValue={product?.description ?? ""}
              className="input"
            />
          </div>
          <div>
            <label className="label" htmlFor="p-care">
              Care Instructions (one bullet per line)
            </label>
            <textarea
              id="p-care"
              name="careInstructions"
              rows={3}
              defaultValue={product?.careInstructions ?? ""}
              className="input"
            />
          </div>
          <div>
            <label className="label" htmlFor="p-video">
              YouTube Video URL (optional, https:// only)
            </label>
            <input
              id="p-video"
              name="videoUrl"
              defaultValue={product?.videoUrl ?? ""}
              placeholder="https://www.youtube.com/watch?v=..."
              className="input"
            />
          </div>
        </div>

        {/* Custom Product FAQs Builder */}
        <div className="border-t border-sand pt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl text-maroon">Product FAQs (SEO &amp; Rich Google Schema)</h2>
              <p className="text-xs text-muted mt-0.5">
                Add custom questions &amp; answers for this product (also output as Google `FAQPage` structured data). If
                left empty, smart Pakistani-craftsmanship &amp; UK-delivery FAQs are generated automatically.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {faqs.length === 0 && (
                <button
                  type="button"
                  onClick={loadStarterFaqs}
                  className="btn btn-outline !px-3 !py-1.5 rounded text-xs"
                >
                  Load UK/Pakistan Starter FAQs
                </button>
              )}
              <button
                type="button"
                onClick={addFaq}
                className="btn bg-ink text-white hover:bg-maroon !px-3.5 !py-1.5 rounded text-xs"
              >
                + Add FAQ Question
              </button>
            </div>
          </div>

          {faqs.length === 0 ? (
            <p className="rounded border border-dashed border-sand bg-ivory p-4 text-xs text-muted">
              No custom FAQs added yet — automatic product FAQs are active. Click <strong>+ Add FAQ Question</strong> or{" "}
              <strong>Load UK/Pakistan Starter FAQs</strong> to write your own.
            </p>
          ) : (
            <div className="space-y-3">
              {faqs.map((faq, idx) => (
                <div key={idx} className="rounded-lg border border-sand bg-ivory p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-wider font-semibold text-maroon">
                      FAQ #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFaq(idx)}
                      className="text-xs text-red-700 underline"
                    >
                      Remove
                    </button>
                  </div>
                  <div>
                    <label className="label">Question *</label>
                    <input
                      name="faqQuestion"
                      value={faq.q}
                      onChange={(e) => updateFaq(idx, "q", e.target.value)}
                      maxLength={250}
                      placeholder="e.g. Is this suit handmade in Pakistan and shipped from the UK?"
                      className="input text-sm"
                    />
                  </div>
                  <div>
                    <label className="label">Answer *</label>
                    <textarea
                      name="faqAnswer"
                      rows={2}
                      value={faq.a}
                      onChange={(e) => updateFaq(idx, "a", e.target.value)}
                      maxLength={2000}
                      placeholder="Write a helpful answer for UK customers…"
                      className="input text-sm"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SEO Meta */}
        <div className="grid gap-4 md:grid-cols-2 border-t border-sand pt-5">
          <div>
            <label className="label" htmlFor="p-mt">
              SEO Meta Title
            </label>
            <input
              id="p-mt"
              name="metaTitle"
              maxLength={120}
              defaultValue={product?.metaTitle ?? ""}
              placeholder="Auto-generated with UK & Made-in-Pakistan keywords if blank"
              className="input"
            />
          </div>
          <div>
            <label className="label" htmlFor="p-md">
              SEO Meta Description
            </label>
            <input
              id="p-md"
              name="metaDescription"
              maxLength={300}
              defaultValue={product?.metaDescription ?? ""}
              placeholder="Auto-generated from short description if blank"
              className="input"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button disabled={pending} className="btn bg-maroon text-white hover:bg-maroon-dark rounded">
            {pending ? "Saving…" : product ? "Save Changes" : "Create Product"}
          </button>
        </div>
      </form>

      {/* Current Saved Product Images with Main Badge & "Set as Main" Action */}
      {product && product.images.length > 0 && (
        <div className="admin-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl">Saved Product Photos ({product.images.length})</h2>
            <p className="text-xs text-muted">First photo is the Main Image; the rest appear in the Product Gallery.</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-4">
            {product.images.map((img, idx) => (
              <div
                key={img.id}
                className={`space-y-2 rounded-lg border p-2 ${idx === 0 ? "border-maroon bg-ivory" : "border-sand"}`}
              >
                <div className="relative aspect-[3/4] overflow-hidden rounded bg-sand">
                  <Image src={img.url} alt="" fill sizes="160px" className="object-cover object-top" />
                  {idx === 0 && (
                    <span className="absolute left-1.5 top-1.5 rounded bg-maroon px-2 py-0.5 text-[10px] uppercase tracking-wider text-white">
                      Main Image
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between text-xs px-0.5">
                  {idx > 0 ? (
                    <form action={setMainProductImageAction.bind(null, img.id, product.id)}>
                      <button type="submit" className="text-maroon font-medium underline cursor-pointer">
                        Set as Main
                      </button>
                    </form>
                  ) : (
                    <span className="text-muted text-[11px]">Cover photo</span>
                  )}
                  <form action={deleteProductImageAction.bind(null, img.id, product.id)}>
                    <button type="submit" className="text-red-700 underline cursor-pointer">
                      Remove
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {product && (
        <div className="admin-card p-6 border-red-200 flex items-center justify-between">
          <div>
            <h3 className="font-medium text-red-800">Delete Product</h3>
            <p className="text-xs text-muted">Permanently removes this product from the catalogue.</p>
          </div>
          <form
            action={async () => {
              await deleteProductAction(product.id);
            }}
          >
            <button
              type="submit"
              className="btn border border-red-600 text-red-700 hover:bg-red-600 hover:text-white rounded"
            >
              Delete
            </button>
          </form>
        </div>
      )}

      {/* Website Media Gallery Picker Modal */}
      {pickerTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Website Image Gallery"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
        >
          <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl border border-sand">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand bg-ivory px-6 py-4">
              <div>
                <h3 className="font-display text-2xl text-maroon">
                  {pickerTarget === "main"
                    ? "Select Main Product Image from Website Gallery"
                    : "Select Gallery Images from Website Gallery"}
                </h3>
                <p className="text-xs text-muted">
                  {mediaLibrary.length} photos available across your website catalogue &amp; uploads.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPickerTarget(null)}
                className="rounded-full border border-sand bg-white px-3.5 py-1.5 text-xs uppercase tracking-wider hover:border-ink"
              >
                Done
              </button>
            </div>

            <div className="border-b border-sand px-6 py-3">
              <input
                type="search"
                value={libraryFilter}
                onChange={(e) => setLibraryFilter(e.target.value)}
                placeholder="Filter by design name (e.g. jahan ara, feroza, aabroo, pure silk)…"
                className="input text-sm"
              />
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {filteredLibrary.length === 0 ? (
                <p className="py-12 text-center text-sm text-muted">No matching images in the website gallery.</p>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                  {filteredLibrary.map((item) => {
                    const isSelected =
                      pickerTarget === "main"
                        ? selectedMainLibraryUrl === item.url
                        : selectedGalleryLibraryUrls.includes(item.url);
                    return (
                      <button
                        key={item.url}
                        type="button"
                        onClick={() => {
                          if (pickerTarget === "main") {
                            setSelectedMainLibraryUrl(item.url);
                            setPickerTarget(null);
                          } else {
                            toggleGalleryPick(item.url);
                          }
                        }}
                        className={`group text-left rounded-lg border-2 p-1.5 transition ${
                          isSelected ? "border-maroon bg-ivory ring-2 ring-maroon/30" : "border-transparent hover:border-sand"
                        }`}
                      >
                        <div className="relative aspect-[3/4] overflow-hidden rounded bg-sand">
                          <Image src={item.url} alt={item.label} fill sizes="140px" className="object-cover object-top" />
                          {isSelected && (
                            <span className="absolute right-1 top-1 rounded-full bg-maroon px-1.5 py-0.5 text-[10px] font-bold text-white">
                              ✓
                            </span>
                          )}
                        </div>
                        <p className="mt-1 truncate text-[11px] text-muted">{item.label}</p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {pickerTarget === "gallery" && (
              <div className="flex items-center justify-between border-t border-sand bg-ivory px-6 py-3 text-xs">
                <span>
                  <strong>{selectedGalleryLibraryUrls.length}</strong> image(s) selected
                </span>
                <button
                  type="button"
                  onClick={() => setPickerTarget(null)}
                  className="btn bg-maroon text-white hover:bg-maroon-dark !py-2 !px-5 rounded"
                >
                  Confirm Selection
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
