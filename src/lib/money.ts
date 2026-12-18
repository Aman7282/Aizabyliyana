export function formatGBP(pence: number): string {
  return new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(pence / 100);
}

/** Parse a user-entered pounds amount ("129.99") to integer pence. Returns null if invalid. */
export function poundsToPence(input: string | null | undefined): number | null {
  if (input == null) return null;
  const s = String(input).trim().replace(/[£,\s]/g, "");
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(s)) return null;
  const [whole, frac = ""] = s.split(".");
  return parseInt(whole, 10) * 100 + parseInt((frac + "00").slice(0, 2), 10);
}

export function penceToPounds(pence: number | null | undefined): string {
  if (pence == null) return "";
  return (pence / 100).toFixed(2);
}

/** UK prices are VAT-inclusive; extract the VAT portion at 20% for display on invoices. */
export function vatPortion(totalPence: number, rate = 0.2): number {
  return Math.round(totalPence - totalPence / (1 + rate));
}
