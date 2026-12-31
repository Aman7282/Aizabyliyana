import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shop/Breadcrumbs";
import { CookieSettingsLink } from "@/components/shop/CookieConsent";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "Cookie and local storage disclosure for Aiza by Liyaana in compliance with UK PECR.",
  keywords: ["Aiza cookie settings", "analytics cookie preferences"],
  alternates: { canonical: "/cookie-policy" },
};

export default function CookiePolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 md:px-8 space-y-10">
      <Breadcrumbs items={[{ name: "Cookie Policy", href: "/cookie-policy" }]} />
      <header className="space-y-2 border-b border-sand pb-6">
        <p className="eyebrow">UK PECR Compliance</p>
        <h1 className="font-display text-4xl md:text-5xl text-maroon">Cookie Policy</h1>
      </header>
      <article className="prose-aiza">
        <p>
          We minimise cookies and set <strong>no non-essential tracking or advertising cookies by default</strong>.
        </p>
        <h2>Storage &amp; Cookies We Use</h2>
        <ul>
          <li><strong>Shopping bag (`localStorage`):</strong> strictly necessary to remember items in your bag.</li>
          <li><strong>Cookie preferences (`localStorage`):</strong> strictly necessary to remember your consent choice.</li>
          <li><strong>Admin session cookie (`__Host-aiza_sid`):</strong> strictly necessary HttpOnly, Secure, SameSite=Strict cookie used only for staff login.</li>
          <li><strong>YouTube embeds:</strong> loaded via `youtube-nocookie.com` (privacy-enhanced mode) only when you click play.</li>
        </ul>
        <p>
          You can update your cookie preferences at any time:{" "}
          <CookieSettingsLink className="text-maroon underline font-medium" />.
        </p>
      </article>
    </div>
  );
}
