"use client";

import { useState, useTransition } from "react";
import { deletePost } from "./actions";

export default function DeletePost({ id, title }: { id: string; title: string }) {
  const [pending, start] = useTransition();
  const [failed, setFailed] = useState(false);

  function confirmDelete() {
    if (!window.confirm('Permanently delete “' + title + '”? This cannot be undone.')) return;
    setFailed(false);
    start(async () => {
      try {
        await deletePost(id);
      } catch {
        setFailed(true);
      }
    });
  }

  return <div className="text-red-800">
    <button type="button" className="hover:underline disabled:opacity-50" disabled={pending}
      aria-label={"Delete " + title} onClick={confirmDelete}>
      {pending ? "Deleting…" : "Delete"}
    </button>
    {failed && <p role="alert" className="text-sm">Could not confirm deletion. Refresh the list.</p>}
  </div>;
}
