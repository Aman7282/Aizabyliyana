import type { Metadata } from "next";
import { CheckoutForm } from "@/components/shop/CheckoutForm";
import { enabledPaymentMethods } from "@/lib/payments";
import { shippingConfig } from "@/lib/shipping";

export const metadata: Metadata = {
  title: "Secure Checkout",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 md:px-8 space-y-8">
      <div>
        <p className="eyebrow">Secure Checkout</p>
        <h1 className="font-display text-4xl md:text-5xl mt-1">Complete Your Order</h1>
      </div>
      <CheckoutForm
        methods={enabledPaymentMethods()}
        ukShippingPence={shippingConfig.ukPence}
        intlShippingPence={shippingConfig.intlPence}
        freeThresholdPence={shippingConfig.freeThresholdPence}
        codFeePence={shippingConfig.codFeePence}
      />
    </div>
  );
}
