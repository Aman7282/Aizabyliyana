import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false, // don't advertise the framework
  reactStrictMode: true,
  experimental: {
    turbopackPluginRuntimeStrategy: "workerThreads",
    serverActions: {
      bodySizeLimit: "12mb", // product image uploads (each file is still capped at 5MB)
      allowedOrigins: process.env.SITE_URL ? [new URL(process.env.SITE_URL).host] : undefined,
    },
  },
  images: {
    unoptimized: true, // uploads are already resized + re-encoded to WebP by sharp
  },
  async redirects() {
    // Keep old WordPress/WooCommerce URLs working (SEO equity preserved)
    return [
      { source: "/collections/all", destination: "/shop", permanent: true },
      { source: "/pages/about-us", destination: "/about-us", permanent: true },
      { source: "/about-aiza-by-liyaana", destination: "/about-us", permanent: true },
      { source: "/the-brand", destination: "/about-us", permanent: true },
      { source: "/pages/contact", destination: "/contact", permanent: true },
      { source: "/contact-us", destination: "/contact", permanent: true },
      { source: "/refund_returns", destination: "/returns-and-refunds", permanent: true },
      { source: "/new-arrivals", destination: "/shop?sort=newest", permanent: true },
      { source: "/sale", destination: "/shop", permanent: true },
      { source: "/lookbooks", destination: "/collections", permanent: true },
      { source: "/product/:slug", destination: "/products/:slug", permanent: true },
      { source: "/product-category/:slug", destination: "/collections/:slug", permanent: true },
    ];
  },
};

export default nextConfig;
