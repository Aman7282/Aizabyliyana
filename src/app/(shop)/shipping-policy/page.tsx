import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shop/Breadcrumbs";
import { formatGBP } from "@/lib/money";
import { shippingConfig } from "@/lib/shipping";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Delivery Information",
  description: "UK and international delivery costs, dispatch times and customs information for Aiza by Liyaana.",
  keywords: ["UK delivery for Pakistani dresses", "silk suit shipping times"],
  alternates: { canonical: "/shipping-policy" },
};

export default function ShippingPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 md:px-8 space-y-10">
      <Breadcrumbs items={[{ name: "Delivery Information", href: "/shipping-policy" }]} />
      <header className="space-y-2 border-b border-sand pb-6">
        <p className="eyebrow">Shipping</p>
        <h1 className="font-display text-4xl md:text-5xl text-maroon">Delivery Information</h1>
      </header>
      <article className="prose-aiza">
        <h2>Delivery Charges</h2>
        <ul>
          <li><strong>UK Standard Tracked Delivery:</strong> {formatGBP(shippingConfig.ukPence)} (FREE on orders over {formatGBP(shippingConfig.freeThresholdPence)})</li>
          <li><strong>International Tracked Delivery:</strong> {formatGBP(shippingConfig.intlPence)}</li>
        </ul>
        <h2>Dispatch &amp; Lead Times</h2>
        <ul>
          <li><strong>Ready-to-wear in-stock items:</strong> typically dispatched within 2–3 working days from Manchester.</li>
          <li><strong>Custom-stitched / made-to-measure orders:</strong> tailoring and handwork lead times are confirmed with you after order placement (typically 2–4 weeks).</li>
          <li>Under the UK Consumer Rights Act 2015, unless otherwise agreed, standard orders are delivered within 30 days.</li>
        </ul>
        <h2>International Orders &amp; Customs</h2>
        <p>
          Orders shipped outside the United Kingdom may be subject to local import duties, taxes or customs charges levied
          by the destination country. These charges are the responsibility of the recipient.
        </p>
        <h2>Tracking &amp; Support</h2>
        <p>
          Once dispatched, your tracking number will appear on your private order confirmation page. For delivery
          enquiries, contact <a href={`mailto:${site.email}`}>{site.email}</a> or {site.phone}.
        </p>
      </article>
    </div>
  );
}
