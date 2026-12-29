"use client";

import { useEffect, useRef, useState } from "react";
import type { MediaLibraryItem } from "@/lib/media-library";

export default function ImageField({ name, label, initial, library }: {
  name: string; label: string; initial?: string | null; library: MediaLibraryItem[];
}) {
  const file = useRef<HTMLInputElement>(null);
  const [query, search] = useState("");
  const [open, toggle] = useState(false);
  const [choice, select] = useState<string | null>(null);
  const [preview, show] = useState("");
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  const src = preview || (choice ?? initial);
  const results = library.filter(item => item.label.toLowerCase().includes(query.trim().toLowerCase()));
  function choose(url: string) {
    if (file.current) file.current.value = "";
    select(url);
    show("");
    toggle(false);
  }
  return <fieldset className="border rounded p-3 space-y-3">
    <legend className="px-1 font-medium">{label}</legend>
    {src && <div className="flex gap-4 items-center">
      <img src={src} alt={label} className="w-28 h-28 object-contain bg-neutral-100"/>
      <button type="button" onClick={() => choose("")}>Remove</button>
    </div>}
    <input type="hidden" name={"library-" + name} value={choice || ""}/>
    {choice === "" && !preview && <input type="hidden" name={"remove-" + name} value="1"/>}
    <input className="max-w-full file:border file:rounded file:p-2 file:mr-2" ref={file} aria-label={"Upload " + label}
      name={name} type="file" accept="image/jpeg,image/png,image/webp" onChange={e => {
        const image = e.target.files?.[0];
        show(image ? URL.createObjectURL(image) : "");
        select(null);
        toggle(false);
      }}/>
    <button className="block underline text-[#700000]" type="button" aria-expanded={open} onClick={() => toggle(!open)}>
      {open ? "Close library" : "Choose from website image library"}
    </button>
    {open && <div>
      <input type="search" aria-label="Search images" placeholder="Search images" value={query}
        onKeyDown={e => { if (e.key === "Enter") e.preventDefault(); }}
        onChange={e => search(e.target.value)} className="border p-2 w-full mb-2"/>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-80 overflow-y-auto">
        {!results.length && <p>No images found.</p>}
        {results.map(item => <button key={item.url} type="button" onClick={() => choose(item.url)}
          className="border rounded p-1 hover:border-black truncate">
          <img loading="lazy" src={item.url} alt="" className="aspect-square object-cover w-full"/>
          {item.label}
        </button>)}
      </div>
    </div>}
  </fieldset>;
}
