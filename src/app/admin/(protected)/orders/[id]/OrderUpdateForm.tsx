"use client";

import { useActionState } from "react";
import { anonymiseOrderAction, updateOrderAction, type ActionState } from "../../../actions";

const initial: ActionState = {};
const STATUSES = ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];
const PAY_STATUSES = ["UNPAID", "AWAITING", "PAID", "FAILED", "REFUNDED"];

export function OrderUpdateForm({
  order,
  canManage,
}: {
  order: {
    id: string;
    status: string;
    paymentStatus: string;
    trackingNumber: string | null;
    adminNote: string | null;
    anonymisedAt: Date | null;
  };
  canManage: boolean;
}) {
  const [state, action, pending] = useActionState(updateOrderAction, initial);
  const [gdprState, gdprAction, gdprPending] = useActionState(async () => anonymiseOrderAction(order.id), initial);

  return (
    <div className="space-y-4">
      <form action={action} className="admin-card p-6 space-y-4">
        <h2 className="font-display text-2xl">Update Order</h2>
        <input type="hidden" name="id" value={order.id} />
        {state.error && <p className="field-error">{state.error}</p>}
        {state.ok && <p className="text-sm text-emerald-700">{state.message}</p>}

        <div>
          <label className="label" htmlFor="o-status">Order Status</label>
          <select id="o-status" name="status" defaultValue={order.status} className="input">
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="o-pstatus">Payment Status</label>
          <select id="o-pstatus" name="paymentStatus" defaultValue={order.paymentStatus} className="input">
            {PAY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="o-track">Tracking Number</label>
          <input id="o-track" name="trackingNumber" defaultValue={order.trackingNumber ?? ""} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="o-note">Internal Admin Note</label>
          <textarea id="o-note" name="adminNote" rows={3} defaultValue={order.adminNote ?? ""} className="input" />
        </div>
        <label className="flex items-center gap-2 text-xs text-muted cursor-pointer">
          <input type="checkbox" name="restock" className="accent-maroon" />
          <span>Restock items if changing to Cancelled / Refunded</span>
        </label>
        <button disabled={pending} className="btn w-full bg-maroon text-white hover:bg-maroon-dark rounded">
          {pending ? "Saving…" : "Save Order"}
        </button>
      </form>

      {canManage && !order.anonymisedAt && (
        <form action={gdprAction} className="admin-card p-5 space-y-2 border-amber-200">
          <h3 className="text-xs uppercase tracking-wider font-medium text-amber-900">UK GDPR Erasure</h3>
          <p className="text-xs text-muted">Anonymises customer name, email, phone and address while preserving accounting totals.</p>
          {gdprState.error && <p className="field-error">{gdprState.error}</p>}
          {gdprState.ok && <p className="text-xs text-emerald-700">{gdprState.message}</p>}
          <button disabled={gdprPending} className="btn w-full border border-amber-600 text-amber-800 hover:bg-amber-600 hover:text-white rounded text-xs">
            Anonymise Personal Data
          </button>
        </form>
      )}
    </div>
  );
}
