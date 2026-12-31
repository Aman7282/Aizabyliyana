import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/shop/Breadcrumbs";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: `Terms of sale and website use for ${site.name}, Manchester, United Kingdom.`,
  keywords: ["Aiza order terms", "custom stitching terms and conditions"],
  alternates: { canonical: "/terms-and-conditions" },
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 md:px-8 space-y-10">
      <Breadcrumbs items={[{ name: "Terms & Conditions", href: "/terms-and-conditions" }]} />
      <header className="space-y-2 border-b border-sand pb-6">
        <p className="eyebrow">Legal</p>
        <h1 className="font-display text-4xl md:text-5xl text-maroon">Terms &amp; Conditions</h1>
        <p className="text-xs text-muted">Last updated: December 2026</p>
      </header>
      <article className="prose-aiza">
        <h2>1. Business Information</h2>
        <p>
          This website is operated by <strong>{site.business.legalName}</strong>, {site.business.address}.
          {site.business.companyNumber && ` Registered in England & Wales No. ${site.business.companyNumber}.`}
          {site.business.vatNumber && ` VAT No. ${site.business.vatNumber}.`}
          {" "}Email: <a href={`mailto:${site.email}`}>{site.email}</a> | Phone: {site.phone}.
        </p>
        <h2>2. Orders &amp; Contract Formation</h2>
        <p>
          All prices are shown in GBP (£) and include VAT where applicable. Submitting an order is an offer to buy; a
          binding contract is formed when we accept your order and confirm dispatch or tailoring commencement. We
          reserve the right to decline an order (with a full refund if paid) if an item is out of stock or priced in
          error.
        </p>
        <h2>3. Handmade &amp; Custom-Stitched Goods</h2>
        <p>
          Our silk suits feature hand embroidery, beads, dabka and crystals; slight variations in tone or placement are
          a natural hallmark of artisanal craftsmanship. Customers choosing custom stitching are responsible for the
          accuracy of submitted inch measurements.
        </p>
        <h2>4. Payment &amp; Security</h2>
        <p>
          Accepted payment methods are displayed at checkout (Stripe cards/wallets, PayPal, UK Bank Transfer, and Cash
          on Delivery in the UK where enabled). All prices and totals are calculated and verified on our server.
        </p>
        <h2>5. Returns &amp; Cancellations</h2>
        <p>
          Please review our <Link href="/returns-and-refunds">Returns &amp; Refunds Policy</Link> for full details of
          your statutory UK consumer rights and the bespoke garment exemption.
        </p>
        <h2>6. Governing Law</h2>
        <p>
          These terms are governed by the laws of England and Wales. Nothing in these terms limits your statutory
          rights as a consumer in the United Kingdom.
        </p>
      </article>
    </div>
  );
}
