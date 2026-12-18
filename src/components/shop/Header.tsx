import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/db";
import { shippingConfig } from "@/lib/shipping";
import { formatGBP } from "@/lib/money";
import { HeaderClient } from "./HeaderClient";

export async function Header() {
  const categories = await db.category.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { name: true, slug: true },
  });

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-sand">
      <div className="bg-ink text-white text-center text-[11px] tracking-[0.25em] uppercase py-2 px-4">
        Free UK delivery on orders over {formatGBP(shippingConfig.freeThresholdPence)} · Designed in Manchester
      </div>
      <HeaderClient categories={categories}>
        <Link href="/" aria-label="Aiza by Liyaana — home" className="block">
          <Image src="/images/logo.png" alt="Aiza by Liyaana" width={150} height={78} priority className="h-14 w-auto md:h-16" />
        </Link>
      </HeaderClient>
    </header>
  );
}
