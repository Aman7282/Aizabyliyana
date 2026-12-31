import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shop/Breadcrumbs";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Returns & Refunds Policy",
  description: "UK consumer cancellation rights, exchanges, and bespoke garment exemptions for Aiza by Liyaana.",
  keywords: ["silk suit returns UK", "custom order refunds"],
  alternates: { canonical: "/returns-and-refunds" },
};

export default function ReturnsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 md:px-8 space-y-10">
      <Breadcrumbs items={[{ name: "Returns & Refunds", href: "/returns-and-refunds" }]} />
      <header className="space-y-2 border-b border-sand pb-6">
        <p className="eyebrow">UK Consumer Rights</p>
        <h1 className="font-display text-4xl md:text-5xl text-maroon">Returns &amp; Refunds Policy</h1>
        <p className="text-xs text-muted">Last updated: December 2026</p>
      </header>
      <article className="prose-aiza">
        <h2>Standard Ready-to-Wear &amp; Unstitched Items (UK Online Orders)</h2>
        <p>
          In accordance with the <strong>UK Consumer Contracts (Information, Cancellation and Additional Charges)
          Regulations 2013</strong>, if you buy standard (non-customised) goods online, you have the right to cancel
          your order within <strong>14 calendar days</strong> of receiving the goods without giving a reason.
        </p>
        <ul>
          <li>To cancel, notify us in writing at <a href={`mailto:${site.email}`}>{site.email}</a> quoting your order number within 14 days of delivery.</li>
          <li>You then have a further 14 days to return the item(s) to us in their original, unworn, unused condition with all tags and packaging intact.</li>
          <li>We will issue a full refund of the item price and standard outbound delivery charge (if returning the entire order) within 14 days of receiving the returned goods (or proof of postage), using your original payment method.</li>
          <li>Return postage costs are your responsibility unless the item is faulty, damaged or sent in error.</li>
          <li>Where requested, we are also happy to offer a size exchange (subject to stock availability) or store credit.</li>
        </ul>

        <h2>Bespoke &amp; Custom-Stitched Garments</h2>
        <p>
          Under Regulation 28(1)(b) of the UK Consumer Contracts Regulations 2013, the 14-day right to cancel{" "}
          <strong>does not apply</strong> to garments that are made to your specification or clearly personalised —
          including all <strong>Custom Stitched / made-to-measure orders</strong>. These items cannot be returned,
          exchanged or refunded for change of mind once tailoring has begun.
        </p>

        <h2>Faulty, Damaged or Incorrect Items</h2>
        <p>
          Nothing in this policy affects your statutory rights under the <strong>UK Consumer Rights Act 2015</strong>.
          If any item (including a custom-stitched garment) arrives faulty, damaged or not as described, please contact{" "}
          <a href={`mailto:${site.email}`}>{site.email}</a> or {site.phone} with photos and your order number. You are
          entitled to a repair, replacement or full refund including return postage.
        </p>

        <h2>How to Return an Item</h2>
        <p>
          Please contact <a href={`mailto:${site.email}`}>{site.email}</a> before posting any return so we can confirm
          the Manchester return address and issue a return reference. We recommend using a tracked postal service.
        </p>
      </article>
    </div>
  );
}
