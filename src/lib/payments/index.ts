import type { PaymentMethod } from "@/generated/prisma/client";

export type MethodInfo = { id: PaymentMethod; label: string; description: string };

export function enabledPaymentMethods(): MethodInfo[] {
  const list: MethodInfo[] = [];
  if (process.env.STRIPE_SECRET_KEY)
    list.push({ id: "STRIPE", label: "Card / Apple Pay / Google Pay", description: "Secure payment via Stripe. We never see or store your card details." });
  if (process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET)
    list.push({ id: "PAYPAL", label: "PayPal", description: "You'll be redirected to PayPal to complete your purchase." });
  if (process.env.BANK_ACCOUNT_NUMBER && process.env.BANK_SORT_CODE)
    list.push({ id: "BANK_TRANSFER", label: "Bank transfer", description: "Pay directly into our UK bank account. Your order ships once payment clears." });
  if (process.env.COD_ENABLED !== "false")
    list.push({ id: "COD", label: "Cash on delivery (UK only)", description: "Pay in cash when your order is delivered." });
  return list;
}

export function bankDetails() {
  return {
    accountName: process.env.BANK_ACCOUNT_NAME || "",
    bankName: process.env.BANK_NAME || "",
    sortCode: process.env.BANK_SORT_CODE || "",
    accountNumber: process.env.BANK_ACCOUNT_NUMBER || "",
    iban: process.env.BANK_IBAN || "",
  };
}

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  STRIPE: "Card (Stripe)",
  PAYPAL: "PayPal",
  BANK_TRANSFER: "Bank transfer",
  COD: "Cash on delivery",
};
