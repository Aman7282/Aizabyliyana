"use client";

import { useActionState } from "react";
import { deleteCategoryAction, saveCategoryAction, type ActionState } from "../../actions";

const initial: ActionState = {};

export function CategoryCreateForm() {
  const [state, action, pending] = useActionState(saveCategoryAction, initial);

  return (
    <form action={action} className="admin-card p-6 space-y-4">
      <h2 className="font-display text-2xl">Create Category</h2>
      {state.error && <p className="field-error">{state.error}</p>}
      {state.ok && <p className="text-sm text-emerald-700">{state.message}</p>}
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label className="label" htmlFor="c-name">Category Name *</label>
          <input id="c-name" name="name" required placeholder="Pure Silk" className="input" />
        </div>
        <div>
          <label className="label" htmlFor="c-slug">SEO Slug (auto if blank)</label>
          <input id="c-slug" name="slug" placeholder="pure-silk" className="input font-mono text-sm" />
        </div>
        <div>
          <label className="label" htmlFor="c-order">Sort Order</label>
          <input id="c-order" name="sortOrder" type="number" defaultValue={0} className="input" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="c-desc">Description</label>
        <textarea id="c-desc" name="description" rows={2} className="input" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="label" htmlFor="c-mt">SEO Meta Title</label>
          <input id="c-mt" name="metaTitle" className="input" />
        </div>
        <div>
          <label className="label" htmlFor="c-md">SEO Meta Description</label>
          <input id="c-md" name="metaDescription" className="input" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="c-img">Category Image (optional)</label>
        <input id="c-img" name="image" type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="input" />
      </div>
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input type="checkbox" name="isActive" defaultChecked className="accent-maroon" />
          <span>Active (visible in navigation)</span>
        </label>
        <button disabled={pending} className="btn bg-maroon text-white hover:bg-maroon-dark rounded">
          {pending ? "Creating…" : "Create Category"}
        </button>
      </div>
    </form>
  );
}

export function DeleteCategoryButton({ id }: { id: string }) {
  const [state, action, pending] = useActionState(async () => deleteCategoryAction(id), initial);
  return (
    <form action={action} className="inline">
      <button disabled={pending} className="text-xs text-red-700 underline cursor-pointer">
        Delete
      </button>
      {state.error && <span className="block text-[11px] text-red-700">{state.error}</span>}
    </form>
  );
}
