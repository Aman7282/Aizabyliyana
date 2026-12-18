import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { markMessageReadAction } from "../../actions";

export default async function AdminMessagesPage() {
  await requireAdmin();
  const messages = await db.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 100 });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl">Messages</h1>
        <p className="text-sm text-muted">{messages.length} enquiries from the contact form.</p>
      </div>
      <div className="space-y-4">
        {messages.length === 0 ? (
          <p className="admin-card p-8 text-center text-muted">No messages yet.</p>
        ) : (
          messages.map((m) => (
            <div key={m.id} className={`admin-card p-5 space-y-2 ${m.isRead ? "opacity-75" : "border-l-4 border-l-maroon"}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="font-medium">{m.subject}</h2>
                  <p className="text-xs text-muted">
                    {m.name} · <a href={`mailto:${m.email}`} className="underline">{m.email}</a>
                    {m.phone ? ` · ${m.phone}` : ""} · {m.createdAt.toLocaleString("en-GB")}
                  </p>
                </div>
                <form action={markMessageReadAction.bind(null, m.id, !m.isRead)}>
                  <button className="text-xs underline text-maroon cursor-pointer">
                    {m.isRead ? "Mark unread" : "Mark read"}
                  </button>
                </form>
              </div>
              <p className="text-sm whitespace-pre-line pt-2 border-t border-sand">{m.message}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
