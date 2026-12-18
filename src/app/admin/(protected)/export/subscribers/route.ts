import { audit } from "@/lib/audit";
import { MANAGERS, requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

function csvCell(v: unknown): string {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET() {
  const admin = await requireAdmin({ roles: MANAGERS });
  const subs = await db.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" } });
  await audit(admin.id, "SUBSCRIBERS_CSV_EXPORTED", "NewsletterSubscriber", undefined, { count: subs.length });

  const header = ["Email", "Subscribed At", "Consent Evidence"];
  const rows = subs.map((s) => [s.email, s.createdAt.toISOString(), s.consentText]);
  const csv = [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="aiza-subscribers.csv"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
