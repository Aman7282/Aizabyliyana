import type { Metadata } from "next";
import { CartView } from "@/components/shop/CartView";
import { shippingConfig } from "@/lib/shipping";

export const metadata: Metadata = {
  title: "Shopping Bag",
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 md:px-8 space-y-8">
      <div>
        <p className="eyebrow">Your Selection</p>
        <h1 className="font-display text-4xl md:text-5xl mt-1">Shopping Bag</h1>
      </div>
      <CartView freeThresholdPence={shippingConfig.freeThresholdPence} ukShippingPence={shippingConfig.ukPence} />
    </div>
  );
}
