import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shop/Breadcrumbs";
import { ContactForm } from "@/components/shop/ContactForm";
import { MailIcon, PhoneIcon } from "@/components/shop/Icons";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Contact ${site.name} in Manchester, UK for orders, bespoke sizing, delivery questions or customer support.`,
  keywords: ["Pakistani dress enquiries Manchester", "custom stitching advice UK"],
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-8 space-y-10">
      <Breadcrumbs items={[{ name: "Contact Us", href: "/contact" }]} />
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          <p className="eyebrow">Customer Support</p>
          <h1 className="font-display text-4xl md:text-5xl text-maroon">Contact Us</h1>
          <p className="text-muted leading-relaxed">
            Whether you need help with custom measurements, an existing order or styling advice, our Manchester team is
            happy to help.
          </p>
          <div className="space-y-4 pt-4 text-sm">
            <p className="flex items-center gap-3">
              <MailIcon className="h-5 w-5 text-maroon" />
              <a href={`mailto:${site.email}`} className="hover:underline">{site.email}</a>
            </p>
            <p className="flex items-center gap-3">
              <PhoneIcon className="h-5 w-5 text-maroon" />
              <a href={site.phoneHref} className="hover:underline">{site.phone} (Call / WhatsApp)</a>
            </p>
            <p className="text-muted pt-2">
              <strong>Head Office:</strong><br />
              {site.business.legalName}<br />
              {site.business.address}
            </p>
            <a
              href={`${site.whatsapp}?text=${encodeURIComponent("Hello Aiza by Liyaana, I'd like to speak with customer support.")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn rounded-full border border-[#1f8a4c] text-[#1f8a4c] hover:bg-[#1f8a4c] hover:text-white"
            >
              Chat on WhatsApp
            </a>
          </div>
        </div>
        <div className="lg:col-span-7 rounded-lg border border-sand bg-ivory p-8">
          <h2 className="font-display text-2xl mb-6">Send a Message</h2>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
