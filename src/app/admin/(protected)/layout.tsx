import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logoutAction } from "../actions";

export const metadata: Metadata = {
  title: { default: "Admin Dashboard", template: "%s | Aiza Admin" },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminProtectedLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin({ allowWithout2fa: true });

  const links = [
    { href: "/admin", label: "Dashboard" },
    { href: "/admin/orders", label: "Orders" },
    { href: "/admin/products", label: "Products" },
    ...(admin.role !== "STAFF" ? [{ href: "/admin/blog", label: "Blog" }] : []),
    { href: "/admin/categories", label: "Categories" },
    { href: "/admin/messages", label: "Messages" },
    { href: "/admin/subscribers", label: "Subscribers" },
    ...(admin.role === "SUPER_ADMIN"
      ? [
          { href: "/admin/users", label: "Admin Users" },
          { href: "/admin/audit", label: "Audit Log" },
        ]
      : []),
    { href: "/admin/account", label: "Security & 2FA" },
  ];

  return (
    <div className="min-h-screen bg-[#f6f3ee] flex flex-col lg:flex-row">
      <aside className="w-full lg:w-64 bg-[#141414] text-white flex flex-col justify-between p-6">
        <div>
          <Link href="/admin" className="inline-block bg-white px-3 py-1.5 rounded mb-8">
            <Image src="/images/logo.png" alt="Aiza by Liyaana" width={110} height={56} className="h-9 w-auto" />
          </Link>
          <nav aria-label="Admin" className="space-y-1 text-sm">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="block rounded px-3 py-2 text-white/80 hover:bg-white/10 hover:text-white"
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-8 pt-6 border-t border-white/15 space-y-3 text-xs">
          <div>
            <p className="font-medium text-white">{admin.name}</p>
            <p className="text-white/50">{admin.role.replace("_", " ")}</p>
          </div>
          <Link href="/" target="_blank" className="block text-gold hover:underline">
            View Storefront ↗
          </Link>
          <form action={logoutAction}>
            <button type="submit" className="text-red-300 hover:text-red-200 underline cursor-pointer">
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="flex-1 p-6 lg:p-10 overflow-x-hidden">
        <div className="mx-auto max-w-6xl space-y-6">
          {!admin.totpEnabled && process.env.REQUIRE_ADMIN_2FA !== "false" && (
            <div className="rounded border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
              <strong>Action required:</strong> Enable Two-Factor Authentication (2FA) in{" "}
              <Link href="/admin/account" className="underline font-medium">Security &amp; 2FA</Link> before accessing the dashboard.
            </div>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
