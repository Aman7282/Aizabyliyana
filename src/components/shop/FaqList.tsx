import { site } from "@/lib/site";

export const FAQS = [
  {
    q: "Do you offer custom stitching to my measurements?",
    a: "Choose Custom made on an eligible design. Enter the wearer’s name, shirt and trouser measurements in inches, and any fitting notes before adding it to your bag.",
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

export function FaqList() {
  return (
    <div className="divide-y divide-sand border-y border-sand">
      {FAQS.map((f) => (
        <details key={f.q} className="group py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-5 font-display text-xl sm:text-2xl hover:text-maroon">
            <span>{f.q}</span>
            <span aria-hidden="true" className="text-maroon transition group-open:rotate-45">+</span>
          </summary>
          <p className="faq-answer mt-3 max-w-prose text-sm leading-relaxed text-muted">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
