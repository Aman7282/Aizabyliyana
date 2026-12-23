import { site } from "@/lib/site";

export type FaqItem = { q: string; a: string };

export const FAQS: FaqItem[] = [
  {
    q: "Are Aiza by Liyaana dresses authentically made in Pakistan and delivered in the UK?",
    a: "Yes. Every pure silk and pure sheesha silk ensemble is hand-embellished and tailored by master karigars (artisans) in Pakistan using traditional dabka, zardozi, pulse work, cut dana, pearls and Swarovski crystals, then quality-checked and dispatched directly from our Manchester, UK studio — with no unexpected UK customs delays for British customers.",
  },
  {
    q: "How do I book a custom-made Pakistani dress to my exact measurements?",
    a: "Open any design and click 'Book This Custom Dress'. A step-by-step measurement and booking window opens where you enter the wearer’s name, 9 shirt/kameez measurements and 8 trouser measurements in inches, plus any modesty, sleeve, or neckline preferences, followed by your UK delivery details to place your order immediately.",
  },
  {
    q: "How long does bespoke Pakistani custom stitching and UK delivery take?",
    a: "Bespoke hand-embellished and custom-stitched Pakistani formal suits typically take 2 to 4 weeks for artisanal handwork, tailoring in Pakistan, and tracked delivery from Manchester across London, Birmingham, Bradford, Glasgow and the whole UK. Ready-to-ship UK stock dispatches within 2–3 working days.",
  },
  {
    q: "Which UK payment methods do you accept?",
    a: "We accept Visa, Mastercard, Apple Pay and Google Pay via Stripe, PayPal, UK Bank Transfer, and Cash on Delivery (COD) for eligible UK mainland orders — all priced transparently in GBP (£) inclusive of VAT.",
  },
  {
    q: "Can I request modesty adjustments, sleeve lining or custom trouser styles?",
    a: "Yes. Because each custom dress is cut and stitched individually for you in Pakistan, you can request full-length lined sleeves, higher necklines, longer shirt lengths, or straight/wide-leg trousers in the Styling & Modesty Notes box when booking your dress.",
  },
  {
    q: "What is your UK returns and Consumer Rights policy on bespoke vs ready-to-wear suits?",
    a: "Under the UK Consumer Contracts Regulations 2013, standard off-the-peg (ready-to-ship) garments have a 14-day cancellation window if unworn with original tags attached. Custom-stitched garments made to your personal measurements are exempt from change-of-mind returns under Regulation 28(1)(b), while remaining fully covered by the UK Consumer Rights Act 2015 if faulty.",
  },
  {
    q: "How should I care for pure silk and pure sheesha silk Pakistani formals?",
    a: "All hand-embellished pure silk and sheesha silk suits are strictly specialist dry clean only. Do not machine wash, soak or bleach. Store in a breathable garment bag away from direct sunlight and steam or press gently on low heat from the reverse side, avoiding direct heat on hand embroidery.",
  },
  {
    q: "How can I speak to your Manchester team for measurement help?",
    a: `Message us on WhatsApp or call ${site.phone}, email ${site.email}, or visit our Contact page — our Manchester client-care team is happy to guide you through taking measurements at home.`,
  },
];

export function FaqList({ items = FAQS }: { items?: FaqItem[] }) {
  return (
    <div className="divide-y divide-sand border-y border-sand">
      {items.map((f) => (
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
