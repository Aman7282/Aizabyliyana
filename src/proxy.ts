import { productSlug } from "@/lib/product-seo";
import { site } from "@/lib/site";
import { NextResponse, type NextRequest } from "next/server";

const isProd = process.env.NODE_ENV === "production";
const SESSION_COOKIE = isProd ? "__Host-aiza_sid" : "aiza_sid";

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const key = pathname.match(/^\/products\/([^/]+)$/)?.[1];
  if (key && productSlug(key) !== key) {
    const destination = new URL("/products/" + productSlug(key), isProd ? site.url : req.url);
    destination.search = req.nextUrl.search;
    return NextResponse.redirect(destination, 308);
  }

  // Cheap pre-check for admin area. Real session validation happens server-side in requireAdmin().
  if (pathname.startsWith("/admin") && pathname !== "/admin/login" && !req.cookies.get(SESSION_COOKIE)) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  const nonce = btoa(crypto.randomUUID());
  const csp = [
    `default-src 'self'`,
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isProd ? "" : " 'unsafe-eval'"}`,
    `style-src 'self' 'unsafe-inline'`,
    `img-src 'self' data: blob: https://www.googletagmanager.com https://*.google-analytics.com`,
    `font-src 'self'`,
    `connect-src 'self' https://*.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com${isProd ? "" : " ws:"}`,
    `frame-src https://www.youtube-nocookie.com`,
    `frame-ancestors 'none'`,
    `object-src 'none'`,
    `base-uri 'self'`,
    `form-action 'self' https://checkout.stripe.com https://www.paypal.com https://www.sandbox.paypal.com`,
    isProd ? `upgrade-insecure-requests` : ``,
  ]
    .filter(Boolean)
    .join("; ");

  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const res = NextResponse.next({ request: { headers: requestHeaders } });
  res.headers.set("Content-Security-Policy", csp);
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(self), interest-cohort=()");
  res.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  res.headers.set("Cross-Origin-Resource-Policy", "same-origin");
  if (isProd) res.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");

  if (pathname.startsWith("/admin")) {
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    res.headers.set("Cache-Control", "no-store, max-age=0");
  }
  return res;
}

export const config = {
  matcher: [
    // everything except static assets & media
    { source: "/((?!_next/static|_next/image|media/|images/|favicon.ico|robots.txt|sitemap.xml).*)" },
  ],
};
