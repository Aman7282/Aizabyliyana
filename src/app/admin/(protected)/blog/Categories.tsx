"use client";

import { useState, useTransition } from "react";
import { changeCategory } from "./actions";

export default function Categories({ names }: { names: string[] }) {
  const [previous, edit] = useState("");
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  function save(original: string, next: string) {
    start(async () => {
      const message = await changeCategory(original, next);
      setError(message);
      if (!message) { edit(""); setValue(""); }
    });
  }
  return <section className="p-5 rounded-lg bg-white mb-6">
    <h2 className="text-2xl mb-3">Blog categories</h2>
    <fieldset disabled={pending}>
      <form className="flex flex-wrap gap-2 mb-3" onSubmit={e => {
        e.preventDefault();
        if (value.trim()) save(previous, value.trim());
      }}>
        <input className="border rounded p-2 flex-1 min-w-0" placeholder="Category name" aria-label="Category name"
          required maxLength={191} value={value} onChange={e => setValue(e.target.value)}/>
        <button className="bg-black text-white rounded px-4 py-2">{previous ? "Save name" : "Add category"}</button>
        {previous && <button type="button" onClick={() => { edit(""); setValue(""); }}>Cancel</button>}
      </form>
      {error && <p role="alert" className="text-red-800">{error}</p>}
      {names.map(name => <div key={name} className="flex gap-4 items-center border-t py-2">
        <span className="flex-1 break-all">{name}</span>
        <button onClick={() => { edit(name); setValue(name); }}>Rename</button>
        <button className="text-red-800" onClick={() => {
          if (confirm("Remove “" + name + "” from all articles? The articles will be kept.")) save(name, "");
        }}>Delete</button>
      </div>)}
    </fieldset>
  </section>;
}
