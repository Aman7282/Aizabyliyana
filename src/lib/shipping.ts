const int = (v: string | undefined, d: number) => {
  const n = parseInt(v ?? "", 10);
  return Number.isFinite(n) && n >= 0 ? n : d;
};

export const shippingConfig = {
  ukPence: int(process.env.SHIPPING_UK_PENCE, 499),
  intlPence: int(process.env.SHIPPING_INTL_PENCE, 2500),
  freeThresholdPence: int(process.env.FREE_SHIPPING_THRESHOLD_PENCE, 15000),
  codFeePence: int(process.env.COD_FEE_PENCE, 0),
};

export function calculateShipping(subtotalPence: number, country: string): number {
  if (country === "GB") {
    return subtotalPence >= shippingConfig.freeThresholdPence ? 0 : shippingConfig.ukPence;
  }
  return shippingConfig.intlPence;
}
