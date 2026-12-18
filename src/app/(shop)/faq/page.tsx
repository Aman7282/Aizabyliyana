import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/shop/Breadcrumbs";
import { JsonLd } from "@/components/shop/JsonLd";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Frequently Asked Questions (FAQs)",
  description: "Answers about sizing, custom stitching, UK delivery, payments and returns at Aiza by Liyaana.",
  alternates: { canonical: "/faq" },
};

const FAQS = [
  {
    q: "Do you offer custom stitching to my measurements?",
    a: "Yes. Most suits offer a Custom Stitched option directly on the product page where you can enter your shirt and trouser measurements in inches along with any modesty or fitting notes.",
  },
  {
    q: "Which payment methods do you accept?",
    a: "We accept card payments, Apple Pay and Google Pay via Stripe, PayPal, UK Bank Transfer, and Cash on Delivery for eligible UK orders.",
  },
  {
    q: "How long does UK and international delivery take?",
    a: "Ready-to-wear in-stock items are dispatched within 2–3 working days. Custom-stitched and made-to-order pieces take longer depending on handwork. See our Delivery Information page for full details.",
  },
  {
    q: "What is your returns and exchange policy?",
    a: "Under UK Consumer Contracts Regulations, standard off-the-peg items purchased online may be cancelled within 14 days of receipt if unworn with tags attached. Bespoke / custom-stitched garments made to your measurements are exempt from change-of-mind cancellations unless faulty.",
  },
  {
    q: "How should I care for pure silk and embellished suits?",
    a: "All garments are strictly dry clean only. Do not wash, soak or bleach. Keep away from direct sunlight and iron on low heat from the reverse side, avoiding heat directly on embroidery.",
  },
  {
    q: "How can I contact customer support?",
    a: `Email us at ${site.email}, call or WhatsApp ${site.phone}, or use our Contact page.`,
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 md:px-8 space-y-10">
      <Breadcrumbs items={[{ name: "FAQs", href: "/faq" }]} />
      <header className="space-y-2 border-b border-sand pb-6">
        <p className="eyebrow">Help Centre</p>
        <h1 className="font-display text-4xl md:text-5xl text-maroon">Frequently Asked Questions</h1>
      </header>
      <div className="divide-y divide-sand border-y border-sand">
        {FAQS.map((f) => (
          <details key={f.q} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between font-display text-2xl">
              <span>{f.q}</span>
              <span className="text-maroon transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-muted">{f.a}</p>
          </details>
        ))}
      </div>
      <p className="text-sm text-muted">
        Still have a question? <Link href="/contact" className="text-maroon underline">Contact our team</Link>.
      </p>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />
    </div>
  );
}
