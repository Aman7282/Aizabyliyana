import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/shop/Breadcrumbs";
import { JsonLd } from "@/components/shop/JsonLd";
import { FAQS, FaqList } from "@/components/shop/FaqList";

export const metadata: Metadata = {
  title: "Frequently Asked Questions (FAQs)",
  description: "Answers about sizing, custom stitching, UK delivery, payments and returns at Aiza by Liyaana.",
  keywords: ["Pakistani suit ordering FAQs", "custom stitching and delivery times"],
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 md:px-8 space-y-10">
      <Breadcrumbs items={[{ name: "FAQs", href: "/faq" }]} />
      <header className="space-y-2 border-b border-sand pb-6">
        <p className="eyebrow">Help Centre</p>
        <h1 className="font-display text-4xl md:text-5xl text-maroon">Frequently Asked Questions</h1>
      </header>
      <FaqList />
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
