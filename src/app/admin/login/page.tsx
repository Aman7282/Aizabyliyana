import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Admin Sign In",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  if (await getCurrentAdmin()) redirect("/admin");

  return (
    <main className="min-h-screen bg-[#f6f3ee] flex items-center justify-center px-4">
      <div className="w-full max-w-md admin-card p-8 space-y-6 shadow-sm">
        <div className="flex flex-col items-center text-center gap-2">
          <Image src="/images/aiza-studio.svg" alt="Aiza's Studio by ZS" width={160} height={96} className="h-14 w-auto" />
          <h1 className="font-display text-3xl mt-1">Admin Portal</h1>
          <p className="text-xs text-muted uppercase tracking-widest">Protected · 2FA &amp; Audit Logged</p>
        </div>
        <LoginForm />
        <p className="text-[11px] text-center text-muted">
          Authorised personnel only. All login attempts and IP addresses are logged.
        </p>
      </div>
    </main>
  );
}
