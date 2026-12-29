import { CartProvider } from "@/components/shop/CartProvider";
import { CookieConsent } from "@/components/shop/CookieConsent";
import { Footer } from "@/components/shop/Footer";
import { Header } from "@/components/shop/Header";
import { JsonLd } from "@/components/shop/JsonLd";
import { WhatsAppFloat } from "@/components/shop/WhatsAppFloat";
import { site } from "@/lib/site";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <a href="#main" className="skip-link">Skip to content</a>
      <Header />
      <main id="main" className="min-h-[60vh]">{children}</main>
      <Footer />
      <WhatsAppFloat />
      <CookieConsent />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: site.name,
          url: site.url,
          logo: `${site.url}/images/aiza-studio.svg`,
          email: site.email,
          telephone: site.phone,
          address: { "@type": "PostalAddress", addressLocality: "Manchester", addressCountry: "GB" },
          sameAs: Object.values(site.social),
        }}
      />
    </CartProvider>
  );
}
