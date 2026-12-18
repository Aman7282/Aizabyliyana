import { audit } from "@/lib/audit";
import { MANAGERS, requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

/** Neutralises CSV formula injection (=, +, -, @) for Excel safety. */
function csvCell(v: unknown): string {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET() {
  const admin = await requireAdmin({ roles: MANAGERS });
  const orders = await db.order.findMany({ orderBy: { createdAt: "desc" }, take: 5000 });
  await audit(admin.id, "ORDERS_CSV_EXPORTED", "Order", undefined, { count: orders.length });

  const header = ["Order Number", "Date", "Status", "Payment Method", "Payment Status", "Email", "Name", "City", "Postcode", "Country", "Subtotal GBP", "Shipping GBP", "Total GBP"];
  const rows = orders.map((o) => [
    o.orderNumber,
    o.createdAt.toISOString(),
    o.status,
    o.paymentMethod,
    o.paymentStatus,
    o.email,
    `${o.firstName} ${o.lastName}`,
    o.city,
    o.postcode,
    o.country,
    (o.subtotalPence / 100).toFixed(2),
    (o.shippingPence / 100).toFixed(2),
    (o.totalPence / 100).toFixed(2),
  ]);

  const csv = [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="aiza-orders.csv"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
