# Aiza by Liyaana — E-Commerce Platform

Full-stack Next.js 16 + PostgreSQL + Prisma 7 rebuild of [aizabyliyaana.co.uk](https://aizabyliyaana.co.uk/) featuring SEO-friendly URLs, structured data, bespoke made-to-measure tailoring forms, multi-method UK checkout (Stripe, PayPal, Bank Transfer, Cash on Delivery), a hardened admin dashboard, and UK GDPR / PECR / Consumer Rights compliance.

## Key Security Features
- **No framework leakage**: `poweredByHeader: false`.
- **Nonce-based strict CSP & Security Headers** (`src/proxy.ts`): `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `COOP`, `CORP`, and production `HSTS`.
- **Hardened Admin Auth** (`src/lib/auth.ts`, `src/app/admin/actions.ts`):
  - Mandatory `requireAdmin()` check inside **every** protected page, route handler, and server action.
  - `bcrypt` (cost 12) with constant-time dummy compare to block user enumeration.
  - NCSC-aligned password policy (12+ chars, 3+ character classes).
  - Sliding-window rate limiting stored in PostgreSQL + automatic 15-min lockout after 5 failed attempts.
  - `__Host-` prefixed `HttpOnly`, `Secure`, `SameSite=Strict` session cookies (only SHA-256 hash stored in DB), 8h absolute / 30m idle expiry, password change invalidates all other sessions.
  - **Mandatory TOTP Two-Factor Authentication (2FA)** with secret encrypted at rest using **AES-256-GCM**.
  - **Role-Based Access Control (RBAC)**: `SUPER_ADMIN`, `ADMIN`, `STAFF`.
  - **Immutable Audit Log** recording logins, failures, locks, product/category edits, order updates, GDPR erasures, and CSV exports.
- **Server-side Price & Stock Integrity**: Checkout always recalculates prices, custom stitching fees, shipping, and stock atomically inside a Prisma transaction.
- **Safe Payments**: Stripe Hosted Checkout (PCI DSS SAQ-A, 3DS/SCA) with webhook signature verification + PayPal REST v2 server capture + amount matching.
- **Safe Image Uploads** (`src/lib/upload.ts`): MIME + size cap (5MB) + content sniffing via `sharp` + re-encode to WebP (strips EXIF/GPS & embedded payloads) + random hex filenames served from strict allow-listed `/media/[name]`.
- **CSV Formula Injection Protection** on order/subscriber exports.
- **Privacy-enhanced YouTube embeds** (`youtube-nocookie.com`).

## UK Compliance Features
- **UK GDPR / Data Protection Act 2018**: Privacy Policy, lawful basis disclosure, ICO link, and one-click order personal-data anonymisation in Admin while retaining anonymised HMRC accounting totals.
- **UK PECR**: Cookie consent banner with equal-prominence *Accept all* / *Reject non-essential* / *Manage preferences* (zero non-essential cookies by default); newsletter opt-in stores consent evidence text.
- **UK Consumer Contracts Regulations 2013 & Consumer Rights Act 2015**: Clear 14-day cancellation terms for standard off-the-peg goods, Regulation 28(1)(b) exemption notice for custom-stitched garments, and VAT-inclusive GBP pricing.

## SEO Improvements Over Existing Site
- Clean URLs: `/collections/pure-silk`, `/collections/pure-sheesha-silk`, `/products/jahan-ara`, `/products/muse` (replaces the old `/product/460/` and long sentence slug).
- Category filtering fixed (each category shows only its own products).
- Permanent `301` redirects from old WordPress URLs in `next.config.ts`.
- Complete `/faq`, `/shipping-policy`, `/size-guide`, dynamic `/sitemap.xml`, `/robots.txt`, and `schema.org` JSON-LD (`Organization`, `CollectionPage`, `Product`, `BreadcrumbList`, `FAQPage`).

## Quick Start (Local Development)

1. Create a PostgreSQL database, then copy `.env.example` to `.env` and fill in `DATABASE_URL` and `ENCRYPTION_KEY`:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   ```
2. Install packages, generate Prisma client, apply the committed PostgreSQL migrations, and seed the catalogue:
   ```bash
   npm install
   npx prisma generate
   npm run db:migrate
   npm run db:seed
   ```
3. Create your admin account (if not seeded via `.env`):
   ```bash
   ADMIN_EMAIL=admin@aizabyliyaana.co.uk ADMIN_PASSWORD='YourStrongPassword123!' npm run admin:create
   ```
4. Start the app:
   ```bash
   npm run dev
   ```
5. Visit `http://localhost:3000` (storefront) and `http://localhost:3000/admin/login` (dashboard — you will be prompted to set up 2FA on first sign-in).

> **Note:** Seeded GBP prices (£165–£225) are placeholders because the current live site lists `£0.00`. Update prices, stock, and upload real product photos inside `/admin/products` before launching.
