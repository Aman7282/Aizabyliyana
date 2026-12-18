import Link from "next/link";
import { notFound } from "next/navigation";
import { MANAGERS, requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatGBP } from "@/lib/money";
import { PAYMENT_LABELS } from "@/lib/payments";
import { SHIRT_MEASUREMENTS, TROUSER_MEASUREMENTS } from "@/lib/site";
import { OrderUpdateForm } from "./OrderUpdateForm";

const MEASUREMENT_LABELS = new Map<string, string>([...SHIRT_MEASUREMENTS, ...TROUSER_MEASUREMENTS]);

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const order = await db.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">Order {order.orderNumber}</h1>
          <p className="text-sm text-muted">
            Placed {order.createdAt.toLocaleString("en-GB")} · {PAYMENT_LABELS[order.paymentMethod]}
            {order.paymentRef ? ` · Ref: ${order.paymentRef}` : ""}
          </p>
        </div>
        <Link href="/admin/orders" className="text-sm underline text-muted">← Back to orders</Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6">
          <div className="admin-card p-6 grid sm:grid-cols-2 gap-6 text-sm">
            <div>
              <h2 className="label">Customer</h2>
              <p className="font-medium">{order.firstName} {order.lastName}</p>
              <p>{order.email}</p>
              <p>{order.phone}</p>
              {order.anonymisedAt && <p className="mt-2 badge bg-amber-100 text-amber-800">GDPR Anonymised</p>}
            </div>
            <div>
              <h2 className="label">Delivery Address</h2>
              <p>
                {order.addressLine1}{order.addressLine2 ? `, ${order.addressLine2}` : ""}<br />
                {order.city}{order.county ? `, ${order.county}` : ""} {order.postcode}<br />
                {order.country}
              </p>
              {order.customerNote && <p className="mt-2 text-xs text-muted">Customer note: {order.customerNote}</p>}
            </div>
          </div>

          <div className="admin-card overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Size</th>
                  <th>Qty</th>
                  <th className="text-right">Unit</th>
                  <th className="text-right">Line Total</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item) => {
                  const m = item.measurements as Record<string, string | number> | null;
                  return (
                    <tr key={item.id}>
                      <td>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-xs text-muted font-mono">{item.sku}</p>
                        {m && (
                          <div className="mt-2 rounded bg-ivory border border-sand p-2 text-xs space-y-1">
                            {m.wearerName && <p>Made for: <strong>{String(m.wearerName)}</strong></p>}
                            <p className="font-medium text-maroon">Custom Measurements (inches):</p>
                            <div className="grid grid-cols-2 gap-x-4 gap-y-0.5">
                              {Object.entries(m)
                                .filter(([k]) => k !== "notes" && k !== "wearerName")
                                .map(([k, v]) => (
                                  <span key={k}>{MEASUREMENT_LABELS.get(k) || k}: <strong>{String(v)}&quot;</strong></span>
                                ))}
                            </div>
                            {m.notes && <p className="pt-1 text-muted">Notes: {String(m.notes)}</p>}
                          </div>
                        )}
                      </td>
                      <td>{item.size || "—"}</td>
                      <td>{item.quantity}</td>
                      <td className="text-right">{formatGBP(item.unitPricePence)}</td>
                      <td className="text-right font-medium">{formatGBP(item.lineTotalPence)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="p-5 space-y-1 text-sm border-t border-sand max-w-xs ml-auto">
              <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>{formatGBP(order.subtotalPence)}</span></div>
              <div className="flex justify-between"><span className="text-muted">Delivery</span><span>{formatGBP(order.shippingPence)}</span></div>
              <div className="flex justify-between font-medium text-base pt-2 border-t border-sand"><span>Total</span><span>{formatGBP(order.totalPence)}</span></div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4">
          <OrderUpdateForm order={order} canManage={MANAGERS.includes(admin.role)} />
        </div>
      </div>
    </div>
  );
}
