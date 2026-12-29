import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";
import { CookieSettingsLink } from "./CookieConsent";
import { FacebookIcon, InstagramIcon, MailIcon, PhoneIcon, TiktokIcon, YoutubeIcon } from "./Icons";
import { NewsletterForm } from "./NewsletterForm";

export function Footer() {
  const year = new Date().getFullYear();
  const socials = [
    { href: site.social.facebook, label: "Facebook", Icon: FacebookIcon, bg: "bg-[#3b5998]" },
    { href: site.social.instagram, label: "Instagram", Icon: InstagramIcon, bg: "bg-[#262626]" },
    { href: site.social.tiktok, label: "TikTok", Icon: TiktokIcon, bg: "bg-[#69727d]" },
    { href: site.social.youtube, label: "YouTube", Icon: YoutubeIcon, bg: "bg-[#cd201f]" },
  ];

  return (
    <footer className="bg-black text-white">
      <div className="border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-12 md:px-8 grid gap-8 md:grid-cols-2 items-center">
          <div>
            <p className="eyebrow">The Aiza Circle</p>
            <h2 className="text-3xl mt-2">Be first to see new collections</h2>
            <p className="text-white/60 text-sm mt-2">Early access to launches, festive edits and private offers.</p>
          </div>
          <NewsletterForm />
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-4 md:px-8">
        <div>
          <div className="inline-block bg-white p-2">
            <Image src="/images/logo.png" alt="Aiza by Liyaana" width={130} height={68} className="h-12 w-auto" />
          </div>
          <p className="mt-5 text-sm leading-relaxed text-white/60">
            Contemporary luxury rooted in Pakistani heritage — Eastern artistry with Western refinement. Designed in Manchester.
          </p>
        </div>

        <div>
          <h3 className="font-sans text-base font-semibold uppercase tracking-wide mb-5">Shop</h3>
          <ul className="space-y-3 text-sm text-white/70">
            <li><Link href="/shop" className="hover:text-white">Shop All</Link></li>
            <li><Link href="/collections" className="hover:text-white">Collections</Link></li>
            <li><Link href="/about-us" className="hover:text-white">Our Story</Link></li>
            <li><Link href="/blog" className="hover:text-white">Blog</Link></li>
            <li><Link href="/size-guide" className="hover:text-white">Size Guide</Link></li>
            <li><Link href="/faq" className="hover:text-white">FAQs</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-base font-semibold uppercase tracking-wide mb-5">Customer Care</h3>
          <ul className="space-y-3 text-sm text-white/70">
            <li><Link href="/shipping-policy" className="hover:text-white">Delivery Information</Link></li>
            <li><Link href="/returns-and-refunds" className="hover:text-white">Returns &amp; Refunds</Link></li>
            <li><Link href="/terms-and-conditions" className="hover:text-white">Terms &amp; Conditions</Link></li>
            <li><Link href="/privacy-policy" className="hover:text-white">Privacy Policy</Link></li>
            <li><Link href="/cookie-policy" className="hover:text-white">Cookie Policy</Link></li>
            <li><CookieSettingsLink className="hover:text-white" /></li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-base font-semibold uppercase tracking-wide mb-5">Customer Support</h3>
          <ul className="space-y-3 text-sm text-white/80">
            <li>
              <a href={`mailto:${site.email}`} className="flex items-center gap-3 hover:text-white"><MailIcon /> {site.email}</a>
            </li>
            <li>
              <a href={site.phoneHref} className="flex items-center gap-3 hover:text-white"><PhoneIcon /> {site.phone}</a>
            </li>
          </ul>
          <h3 className="font-sans text-base font-semibold uppercase tracking-wide mt-8 mb-4">Visit Our Social Media</h3>
          <div className="flex gap-2">
            {socials.map(({ href, label, Icon, bg }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
                className={`${bg} flex h-12 w-12 items-center justify-center transition hover:opacity-80`}>
                <Icon className="h-6 w-6" />
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-white/50 md:flex-row md:justify-between md:px-8">
          <p>
            © {year} {site.business.legalName}. All rights reserved.
            {site.business.companyNumber && ` Registered in England & Wales No. ${site.business.companyNumber}.`}
            {site.business.vatNumber && ` VAT No. ${site.business.vatNumber}.`}
          </p>
          <p>All prices in GBP and include VAT where applicable. Secure checkout.</p>
        </div>
      </div>
    </footer>
  );
}
