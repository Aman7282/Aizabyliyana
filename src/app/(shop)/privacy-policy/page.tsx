import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shop/Breadcrumbs";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy (UK GDPR)",
  description: "How Aiza by Liyaana collects, uses, secures and protects your personal data under UK GDPR.",
  keywords: ["Aiza customer privacy", "personal data and order information"],
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 md:px-8 space-y-10">
      <Breadcrumbs items={[{ name: "Privacy Policy", href: "/privacy-policy" }]} />
      <header className="space-y-2 border-b border-sand pb-6">
        <p className="eyebrow">UK GDPR &amp; Data Protection Act 2018</p>
        <h1 className="font-display text-4xl md:text-5xl text-maroon">Privacy Policy</h1>
        <p className="text-xs text-muted">Last updated: December 2026</p>
      </header>
      <article className="prose-aiza">
        <h2>1. Who We Are (Data Controller)</h2>
        <p>
          {site.business.legalName}, {site.business.address}
          {site.business.ico ? ` (ICO Reg: ${site.business.ico})` : ""}. Contact:{" "}
          <a href={`mailto:${site.email}`}>{site.email}</a> | {site.phone}.
        </p>
        <h2>2. Personal Data We Collect</h2>
        <ul>
          <li><strong>Order &amp; delivery data:</strong> name, email, phone number, postal address, order history, and (where chosen) custom garment measurements.</li>
          <li><strong>Payment data:</strong> handled securely by Stripe or PayPal. We never see or store full card numbers or CVV codes.</li>
          <li><strong>Enquiries &amp; marketing:</strong> messages submitted via our contact form and newsletter email addresses (only with your explicit opt-in consent).</li>
          <li><strong>Security &amp; technical logs:</strong> IP address and browser metadata used solely for rate-limiting, fraud prevention and site security.</li>
        </ul>
        <h2>3. Lawful Bases for Processing</h2>
        <ul>
          <li><strong>Contract:</strong> to process, stitch, deliver and support your orders.</li>
          <li><strong>Legal obligation:</strong> to retain financial/VAT transaction records required by HMRC (typically 6 years).</li>
          <li><strong>Consent:</strong> for marketing emails and any non-essential cookies (withdrawable at any time).</li>
          <li><strong>Legitimate interests:</strong> to protect our website and customers against fraud, abuse and cyber-attacks.</li>
        </ul>
        <h2>4. How We Keep Data Secure</h2>
        <p>
          All traffic is encrypted over HTTPS (TLS), admin accounts enforce strong passwords, hashed session tokens,
          rate-limiting and two-factor authentication (TOTP), and sensitive secrets are encrypted with AES-256-GCM.
        </p>
        <h2>5. Data Retention</h2>
        <p>
          Order records required for UK tax accounting are retained for 6 years; upon request, we anonymise personal
          contact details once legal retention obligations are satisfied. Contact enquiries are kept only as long as
          needed to resolve your request.
        </p>
        <h2>6. Your UK GDPR Rights</h2>
        <p>
          You have the right to access, rectify, erase, restrict or object to processing of your personal data, and to
          data portability. Email <a href={`mailto:${site.email}`}>{site.email}</a> to exercise any right. You also
          have the right to complain to the UK <strong>Information Commissioner&apos;s Office (ICO)</strong> at{" "}
          <a href="https://ico.org.uk" target="_blank" rel="noopener noreferrer">ico.org.uk</a>.
        </p>
      </article>
    </div>
  );
}
