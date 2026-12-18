import Link from "next/link";
import { OrderStatus } from "@/generated/prisma/client";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatGBP } from "@/lib/money";
import { PAYMENT_LABELS } from "@/lib/payments";

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin();
  const { status } = await searchParams;
  const validStatus = status && Object.values(OrderStatus).includes(status as OrderStatus) ? (status as OrderStatus) : undefined;

  const orders = await db.order.findMany({
    where: validStatus ? { status: validStatus } : undefined,
    orderBy: { createdAt: "desc" },
    take: 150,
    include: { _count: { select: { items: true } } },
  });

  const totals = await db.order.aggregate({
    where: validStatus ? { status: validStatus } : undefined,
    _sum: { totalPence: true },
    _count: true,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">Orders</h1>
          <p className="text-sm text-muted">
            {totals._count} orders · Combined total: <strong>{formatGBP(totals._sum.totalPence ?? 0)}</strong>
          </p>
        </div>
        <a href="/admin/export/orders" className="btn btn-outline rounded text-xs">
          Export CSV
        </a>
      </div>

      <div className="flex flex-wrap gap-2 text-xs">
        <Link href="/admin/orders" className={`px-3 py-1.5 rounded-full border ${!validStatus ? "bg-ink text-white border-ink" : "border-sand bg-white"}`}>
          All
        </Link>
        {Object.values(OrderStatus).map((s) => (
          <Link
            key={s}
            href={`/admin/orders?status=${s}`}
            className={`px-3 py-1.5 rounded-full border ${validStatus === s ? "bg-maroon text-white border-maroon" : "border-sand bg-white"}`}
          >
            {s}
          </Link>
        ))}
      </div>

      <div className="admin-card overflow-x-auto">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order #</th>
              <th>Date</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Payment</th>
              <th>Status</th>
              <th className="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr><td colSpan={7} className="text-center text-muted py-10">No orders match this filter.</td></tr>
            ) : (
              orders.map((o) => (
                <tr key={o.id}>
                  <td>
                    <Link href={`/admin/orders/${o.id}`} className="font-medium text-maroon hover:underline">
                      {o.orderNumber}
                    </Link>
                  </td>
                  <td className="text-xs text-muted">{o.createdAt.toLocaleDateString("en-GB")}</td>
                  <td>
                    <p>{o.firstName} {o.lastName}</p>
                    <p className="text-xs text-muted">{o.email}</p>
                  </td>
                  <td>{o._count.items}</td>
                  <td className="text-xs">
                    {PAYMENT_LABELS[o.paymentMethod]}
                    <span className={`ml-1 badge ${o.paymentStatus === "PAID" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                      {o.paymentStatus}
                    </span>
                  </td>
                  <td><span className="badge bg-sand text-ink">{o.status}</span></td>
                  <td className="text-right font-medium">{formatGBP(o.totalPence)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
