"use client";

import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import type { MediaLibraryItem } from "@/lib/media-library";
import styles from "@/app/article.module.css";
import { uploadArticleImage } from "./actions";
import ImageField from "./ImageField";

const extensions = [
  StarterKit.configure({
    heading: { levels: [2, 3] }, code: false, codeBlock: false,
    link: { openOnClick: false, autolink: false, HTMLAttributes: { target: null, rel: null } },
  }),
  Image.extend({
    parseHTML() { return [{ tag: 'img[src^="/media/"],img[src^="/images/"]' }]; },
  }),
];

export default function ArticleEditor({ initial, library }: { initial: string; library: MediaLibraryItem[] }) {
  const [html, setHtml] = useState(initial);
  const dialog = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<"link" | "image" | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploads, setUploads] = useState<MediaLibraryItem[]>([]);
  const editor = useEditor({
    extensions, content: initial, immediatelyRender: false, shouldRerenderOnTransaction: true,
    editorProps: { attributes: { class: styles.body, "aria-label": "Article content", role: "textbox", "aria-multiline": "true" } },
    onUpdate({ editor }) { setHtml(editor.getHTML()); },
  });
  if (!editor) return <p>Loading article editor…</p>;
  const image = editor.getAttributes("image");
  const link = editor.getAttributes("link");
  const selected = editor.state.doc.textBetween(editor.state.selection.from, editor.state.selection.to);
  function open(type: "link" | "image") {
    setError("");
    setMode(type);
    dialog.current?.showModal();
  }
  function button(label: string, action: () => void, active?: boolean) {
    return <button type="button" aria-pressed={active} onMouseDown={e => e.preventDefault()} onClick={action}
      className="rounded px-2.5 py-1.5 hover:bg-white aria-pressed:bg-[#361122] aria-pressed:text-white">{label}</button>;
  }
  const input = "block w-full rounded border p-2 mt-1";
  return <div>
    <p className="mb-2">Article content</p>
    <input type="hidden" name="body" value={html}/>
    <div className="border rounded border-neutral-300 focus-within:border-[#761e3e]">
      <div role="group" aria-label="Text formatting" className="sticky top-0 z-10 flex flex-wrap gap-1 border-b bg-[#f6f3ee] p-2">
        {button("Bold", () => editor.chain().focus().toggleBold().run(), editor.isActive("bold"))}
        {button("Italic", () => editor.chain().focus().toggleItalic().run(), editor.isActive("italic"))}
        {button("Underline", () => editor.chain().focus().toggleUnderline().run(), editor.isActive("underline"))}
        {button("H2", () => editor.chain().focus().toggleHeading({ level: 2 }).run(), editor.isActive("heading", { level: 2 }))}
        {button("H3", () => editor.chain().focus().toggleHeading({ level: 3 }).run(), editor.isActive("heading", { level: 3 }))}
        {button("Bullets", () => editor.chain().focus().toggleBulletList().run(), editor.isActive("bulletList"))}
        {button("Numbered", () => editor.chain().focus().toggleOrderedList().run(), editor.isActive("orderedList"))}
        {button(link.href ? "Edit link" : "Link", () => open("link"), !!link.href)}
        {button(image.src ? "Edit image / alt text" : "Image", () => open("image"), !!image.src)}
        {button("Undo", () => editor.chain().focus().undo().run())}
        {button("Redo", () => editor.chain().focus().redo().run())}
      </div>
      <div className="text-base"><EditorContent editor={editor}/></div>
    </div>
    <p className="mt-2 text-neutral-600">Select text to format it. Select an image and choose Edit image / alt text to change it.</p>
    {createPortal(<dialog ref={dialog} onClose={() => setMode(null)} onCancel={e => { if (busy) e.preventDefault(); }}
      className="m-auto w-[min(36rem,94vw)] max-h-[90vh] overflow-auto rounded-lg p-6 backdrop:bg-black/50">
      {mode && <form onSubmit={async e => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const read = (name: string) => String(data.get(name) || "").trim();
        setError("");
        if (mode === "link") {
          let href = read("href");
          if (/^www\./i.test(href)) href = "https://" + href;
          if (!/^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(href) || /[\s\\]/.test(href) || !URL.canParse(href, location.origin))
            return setError("Use https://, a site path like /shop, #section, mailto: or tel:.");
          const chain = editor.chain().focus();
          if (link.href) chain.extendMarkRange("link");
          if (editor.state.selection.empty && !link.href) {
            chain.insertContent({ type: "text", text: read("label") || href, marks: [{ type: "link", attrs: { href } }] });
          } else chain.setLink({ href });
          chain.run();
        } else {
          const alt = read("alt");
          if (!alt) return setError("Describe the image for readers using screen readers.");
          let src = read("library-inline") || (data.has("remove-inline") ? "" : image.src);
          const file = data.get("inline");
          if (file instanceof File && file.size) {
            if (file.size > 5 * 1024 * 1024) return setError("Choose an image up to 5 MB.");
            setBusy(true);
            try {
              const result = await uploadArticleImage(data);
              if (!result.url) return setError(result.error || "Upload failed.");
              src = result.url;
              setUploads(items => [{ url: src, label: alt }, ...items]);
            } catch {
              return setError("Image upload failed. Try again.");
            } finally { setBusy(false); }
          }
          if (!src) return setError("Upload an image or choose one from the website library.");
          const chain = editor.chain().focus();
          if (image.src) chain.updateAttributes("image", { src, alt }).run();
          else chain.setImage({ src, alt }).run();
        }
        dialog.current?.close();
      }}>
        <fieldset disabled={busy} className="space-y-4">
          <h2 className="text-2xl">{mode === "link" ? "Article link" : "Article image"}</h2>
          {mode === "link" ? <>
            {!selected && !link.href && <label className="block">Link text<input className={input} name="label"/></label>}
            <label className="block">Destination<input className={input} name="href" defaultValue={link.href} placeholder="https:// or /shop" required/></label>
          </> : <>
            <ImageField name="inline" label="Upload or select an image" initial={image.src} library={[...uploads, ...library]}/>
            <label className="block">Image alt text<input className={input} name="alt" defaultValue={image.alt} maxLength={500} required/></label>
          </>}
          {error && <p role="alert" className="text-red-800">{error}</p>}
          <div className="flex flex-wrap items-center gap-4">
            <button className="rounded bg-[#361122] px-4 py-2 text-white">{busy ? "Uploading…" : "Apply"}</button>
            <button type="button" onClick={() => dialog.current?.close()}>Cancel</button>
            {mode === "link" && link.href && button("Remove link", () => {
              editor.chain().focus().extendMarkRange("link").unsetLink().run();
              dialog.current?.close();
            })}
            {mode === "image" && image.src && button("Delete image", () => {
              editor.chain().focus().deleteSelection().run();
              dialog.current?.close();
            })}
          </div>
        </fieldset>
      </form>}
    </dialog>, document.body)}
  </div>;
}
