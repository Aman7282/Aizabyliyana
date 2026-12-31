import { productName, productSlug } from "@/lib/product-seo";
import { parseSizes } from "@/lib/sizes";
import Image from "next/image";
import Link from "next/link";
import { formatGBP } from "@/lib/money";

export type ProductCardData = {
  slug: string;
  name: string;
  pricePence: number;
  compareAtPence: number | null;
  stock: number;
  sizes: string;
  allowCustomStitching: boolean;
  stitchingFeePence: number;
  images: { url: string; alt: string | null }[];
  category?: { name: string } | null;
};

export function ProductCard({ product, priority = false }: { product: ProductCardData; priority?: boolean }) {
  const img = product.images[0];
  const second = product.images[1];
  const ready = parseSizes(product.sizes).length > 0;
  const price = product.pricePence + (ready ? 0 : product.stitchingFeePence);
  const onSale = product.compareAtPence && product.compareAtPence > price;
  return (
    <Link href={`/products/${productSlug(product.slug)}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden bg-sand">
        <Image
          src={img?.url || "/images/placeholder.svg"}
          alt={img?.alt || product.name}
          fill
          sizes="(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw"
          className="object-cover object-top transition duration-700 group-hover:scale-105"
          priority={priority}
        />
        {second && (
          <Image
            src={second.url}
            alt=""
            fill
            sizes="(min-width:1024px) 25vw, 50vw"
            className="object-cover object-top opacity-0 transition duration-700 group-hover:opacity-100"
          />
        )}
        {product.stock <= 0 && (
          <span className="absolute left-3 top-3 bg-white px-2 py-1 text-[10px] uppercase tracking-widest">Sold out</span>
        )}
        {onSale && product.stock > 0 && (
          <span className="absolute left-3 top-3 bg-maroon text-white px-2 py-1 text-[10px] uppercase tracking-widest">Sale</span>
        )}
      </div>
      <div className="pt-4 text-center">
        {product.category && <p className="eyebrow mb-1">{product.category.name}</p>}
        <h3 className="font-display text-lg leading-snug group-hover:text-maroon">{productName(product)}</h3>
        <p className="mt-1 text-sm">
          {onSale && <s className="mr-2 text-muted">{formatGBP(product.compareAtPence!)}</s>}
          <span className={onSale ? "text-maroon" : ""}>{formatGBP(price)}</span>
        </p>
        {product.stock > 0 && (
          <p className="mt-2 text-xs font-medium text-maroon underline underline-offset-4">
            {product.allowCustomStitching ? ready ? "Custom made or ready to ship" : "Customise this dress" : "Shop ready to ship"}
          </p>
        )}
      </div>
    </Link>
  );
}
