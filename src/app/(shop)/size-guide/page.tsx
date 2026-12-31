import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shop/Breadcrumbs";
import { SHIRT_MEASUREMENTS, TROUSER_MEASUREMENTS, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Size Guide & How to Measure",
  description: "UK size chart and custom shirt & trouser measurement guide in inches for Aiza by Liyaana suits.",
  keywords: ["Pakistani suit size guide UK", "kameez and trouser measurements"],
  alternates: { canonical: "/size-guide" },
};

const ROWS = [
  ["XS", "6", "34", "28", "36"],
  ["S", "8–10", "36", "30", "38"],
  ["M", "12", "38", "32", "40"],
  ["L", "14–16", "40", "34", "42"],
  ["XL", "18", "43", "37", "45"],
  ["XXL", "20", "46", "40", "48"],
];

export default function SizeGuidePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 md:px-8 space-y-10">
      <Breadcrumbs items={[{ name: "Size Guide", href: "/size-guide" }]} />
      <header className="space-y-2 border-b border-sand pb-6">
        <p className="eyebrow">Tailoring</p>
        <h1 className="font-display text-4xl md:text-5xl text-maroon">Size Guide</h1>
      </header>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-ink text-left text-xs uppercase tracking-wider">
              <th className="py-3 pr-4">Size</th>
              <th className="py-3 pr-4">UK Size</th>
              <th className="py-3 pr-4">Bust (in)</th>
              <th className="py-3 pr-4">Waist (in)</th>
              <th className="py-3 pr-4">Hip (in)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand">
            {ROWS.map((r) => (
              <tr key={r[0]}>
                {r.map((cell, i) => (
                  <td key={i} className={`py-3 pr-4 ${i === 0 ? "font-medium" : "text-muted"}`}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <section className="prose-aiza">
        <h2>Custom Stitched Measurements (Inches)</h2>
        <p>When choosing <strong>Custom Stitched</strong> on a product page, we ask for the following measurements in inches:</p>
        <div className="grid sm:grid-cols-2 gap-6 not-prose text-sm">
          <div className="rounded border border-sand bg-ivory p-5">
            <h3 className="font-display text-xl mb-3 text-maroon">Shirt Measurements</h3>
            <ul className="list-disc pl-5 space-y-1 text-muted">
              {SHIRT_MEASUREMENTS.map(([k, label]) => <li key={k}>{label}</li>)}
            </ul>
          </div>
          <div className="rounded border border-sand bg-ivory p-5">
            <h3 className="font-display text-xl mb-3 text-maroon">Trouser Measurements</h3>
            <ul className="list-disc pl-5 space-y-1 text-muted">
              {TROUSER_MEASUREMENTS.map(([k, label]) => <li key={k}>{label}</li>)}
            </ul>
          </div>
        </div>
        <p className="mt-6">Unsure how to measure? Message us on WhatsApp at <a href={site.whatsapp}>{site.phone}</a> and we will guide you.</p>
      </section>
    </div>
  );
}
