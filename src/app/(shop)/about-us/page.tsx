import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/shop/Breadcrumbs";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Aiza by Liyaana",
  description:
    "Discover the story of Aiza by Liyaana — a Manchester-based luxury fashion label blending Pakistani heritage and artisanal silk craftsmanship with modern Western refinement.",
  keywords: ["Aiza by Liyaana Manchester", "Pakistani fashion studio Manchester"],
  alternates: { canonical: "/about-us" },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 md:px-8 space-y-10">
      <Breadcrumbs items={[{ name: "About Us", href: "/about-us" }]} />
      <header className="space-y-3 border-b border-sand pb-8">
        <p className="eyebrow">{site.motto}</p>
        <h1 className="font-display text-4xl md:text-5xl text-maroon">About Aiza by Liyaana</h1>
      </header>
      <article className="prose-aiza">
        <p>
          <strong>Aiza by Liyaana</strong> is a contemporary luxury fashion label based in Manchester, United Kingdom,
          with designs originating from Pakistan. We blend traditional Pakistani heritage and artisanal craftsmanship
          with modern Western refinement to create timeless ensembles for weddings, Eid, festive gatherings and formal
          occasions.
        </p>
        <h2>Our Craft</h2>
        <p>
          Every garment in our <strong>Pure Silk</strong> and <strong>Pure Sheesha Silk</strong> collections is crafted
          from rich, fluid fabrics and finished by hand with intricate work — including dabka, pulse work, sequins, cut
          dana, layered pearls and Swarovski crystals.
        </p>
        <h2>Made for You</h2>
        <p>
          Because true elegance lies in the fit, our suits are available in standard UK-friendly sizes as well as
          <strong> custom stitched to your exact measurements</strong>. Simply select “Custom Stitched” on any eligible
          design and enter your shirt and trouser measurements in inches, or speak directly to our Manchester team on
          WhatsApp for guidance.
        </p>
        <div className="mt-8 flex flex-wrap gap-3 not-prose">
          <Link href="/shop" className="btn rounded-full bg-maroon text-white hover:bg-maroon-dark">Explore the Collection</Link>
          <Link href="/contact" className="btn btn-outline rounded-full">Contact Us</Link>
        </div>
      </article>
    </div>
  );
}
