import { MANAGERS, requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function AdminSubscribersPage() {
  await requireAdmin({ roles: MANAGERS });
  const subs = await db.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" }, take: 500 });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-4xl">Newsletter Subscribers</h1>
          <p className="text-sm text-muted">{subs.length} opted-in contacts (PECR consent proof stored).</p>
        </div>
        <a href="/admin/export/subscribers" className="btn btn-outline rounded text-xs">Export CSV</a>
      </div>
      <div className="admin-card overflow-x-auto">
        <table className="admin-table">
          <thead>
            <tr><th>Email</th><th>Date</th><th>Consent Evidence</th></tr>
          </thead>
          <tbody>
            {subs.length === 0 ? (
              <tr><td colSpan={3} className="text-center text-muted py-10">No subscribers yet.</td></tr>
            ) : (
              subs.map((s) => (
                <tr key={s.id}>
                  <td className="font-medium">{s.email}</td>
                  <td className="text-xs text-muted">{s.createdAt.toLocaleDateString("en-GB")}</td>
                  <td className="text-xs text-muted">{s.consentText}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
