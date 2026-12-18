import "server-only";
import { authenticator } from "otplib";
import QRCode from "qrcode";
import { site } from "@/lib/site";

authenticator.options = { window: 1, step: 30 }; // allow ±30s clock drift

export function generateTotpSecret(): string {
  return authenticator.generateSecret(20);
}

export function verifyTotp(code: string, secret: string): boolean {
  const clean = code.replace(/\s/g, "");
  if (!/^\d{6}$/.test(clean)) return false;
  try {
    return authenticator.verify({ token: clean, secret });
  } catch {
    return false;
  }
}

export async function totpQrDataUrl(email: string, secret: string): Promise<string> {
  const uri = authenticator.keyuri(email, site.name, secret);
  return QRCode.toDataURL(uri, { margin: 1, width: 220 });
}
