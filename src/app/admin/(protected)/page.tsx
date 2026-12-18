import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatGBP } from "@/lib/money";
import { PAYMENT_LABELS } from "@/lib/payments";

export default async function AdminDashboardPage({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  await requireAdmin();
  const { denied } = await searchParams;
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 86_400_000);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const [
    totalOrders,
    pendingOrders,
    paidRevenue,
    monthRevenue,
    todayOrders,
    productCount,
    categoryCount,
    unreadMessages,
    lowStock,
    recentOrders,
  ] = await Promise.all([
    db.order.count(),
    db.order.count({ where: { status: { in: ["PENDING", "PROCESSING"] } } }),
    db.order.aggregate({ where: { paymentStatus: "PAID" }, _sum: { totalPence: true } }),
    db.order.aggregate({
      where: { paymentStatus: "PAID", createdAt: { gte: thirtyDaysAgo } },
      _sum: { totalPence: true },
      _count: true,
    }),
    db.order.count({ where: { createdAt: { gte: startOfToday } } }),
    db.product.count(),
    db.category.count(),
    db.contactMessage.count({ where: { isRead: false } }),
    db.product.findMany({ where: { isActive: true, stock: { lte: 3 } }, orderBy: { stock: "asc" }, take: 6 }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
  ]);

  const stats = [
    { label: "Total Orders", value: String(totalOrders), sub: `${todayOrders} today` },
    { label: "Total Paid Revenue", value: formatGBP(paidRevenue._sum.totalPence ?? 0), sub: "All time" },
    { label: "30-Day Revenue", value: formatGBP(monthRevenue._sum.totalPence ?? 0), sub: `${monthRevenue._count} paid orders` },
    { label: "Pending / Processing", value: String(pendingOrders), sub: `${unreadMessages} unread messages` },
    { label: "Products", value: String(productCount), sub: `${categoryCount} categories` },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">Dashboard</h1>
          <p className="text-sm text-muted">Overview of orders, revenue and catalogue.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/products/new" className="btn bg-maroon text-white hover:bg-maroon-dark rounded">
            + Add Product
          </Link>
          <Link href="/admin/categories" className="btn btn-outline rounded">
            Manage Categories
          </Link>
        </div>
      </div>

      {denied && (
        <div className="rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          You do not have permission to access that section.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((s) => (
          <div key={s.label} className="admin-card p-5 space-y-1">
            <p className="text-xs uppercase tracking-wider text-muted">{s.label}</p>
            <p className="font-display text-3xl text-ink">{s.value}</p>
            <p className="text-xs text-muted">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-8 admin-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-sand">
            <h2 className="font-display text-2xl">Recent Orders</h2>
            <Link href="/admin/orders" className="text-xs uppercase tracking-wider text-maroon hover:underline">
              View all →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th className="text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center text-muted py-8">No orders yet.</td>
                  </tr>
                ) : (
                  recentOrders.map((o) => (
                    <tr key={o.id}>
                      <td>
                        <Link href={`/admin/orders/${o.id}`} className="font-medium text-maroon hover:underline">
                          {o.orderNumber}
                        </Link>
                      </td>
                      <td>{o.firstName} {o.lastName}</td>
                      <td className="text-xs">{PAYMENT_LABELS[o.paymentMethod]} · {o.paymentStatus}</td>
                      <td><span className="badge bg-sand text-ink">{o.status}</span></td>
                      <td className="text-right font-medium">{formatGBP(o.totalPence)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="lg:col-span-4 admin-card overflow-hidden">
          <div className="px-5 py-4 border-b border-sand">
            <h2 className="font-display text-2xl">Low Stock Alert</h2>
          </div>
          <div className="divide-y divide-sand">
            {lowStock.length === 0 ? (
              <p className="p-5 text-sm text-muted">All active products are well stocked.</p>
            ) : (
              lowStock.map((p) => (
                <div key={p.id} className="flex items-center justify-between px-5 py-3 text-sm">
                  <Link href={`/admin/products/${p.id}`} className="hover:text-maroon font-medium truncate pr-2">
                    {p.name}
                  </Link>
                  <span className={`badge ${p.stock === 0 ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"}`}>
                    {p.stock} left
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
