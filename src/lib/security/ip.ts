import "server-only";
import { headers } from "next/headers";

/**
 * Client IP. Behind a trusted reverse proxy (Vercel / Nginx / Cloudflare) the left-most
 * X-Forwarded-For entry is the client. Configure your proxy to overwrite (not append) this header.
 */
export async function getClientIp(): Promise<string> {
  const h = await headers();
  const cf = h.get("cf-connecting-ip");
  if (cf) return cf.slice(0, 64);
  const xff = h.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim().slice(0, 64);
  return (h.get("x-real-ip") || "unknown").slice(0, 64);
}

export async function getUserAgent(): Promise<string> {
  const h = await headers();
  return (h.get("user-agent") || "").slice(0, 255);
}
