"use client";

import { site } from "@/lib/site";

export function WhatsAppFloat() {
  return (
    <a
      href={`${site.whatsapp}?text=${encodeURIComponent("Hello Aiza by Liyaana, I have a question about your collection.")}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-30 flex items-center gap-2 rounded-full bg-[#1f8a4c] px-4 py-3 text-xs font-medium uppercase tracking-wider text-white shadow-lg transition hover:bg-[#176c3a]"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden>
        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.5 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-1.7-.1a14 14 0 0 1-5.8-4.7c-1-1.3-1.6-2.8-1.6-3.7 0-.9.5-1.4.8-1.7.2-.2.6-.3.9-.3h.6c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .6l-.4.5-.4.5c-.1.1-.3.3-.1.6a8 8 0 0 0 3.7 3.2c.3.1.5.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.8.9c.3.1.4.2.5.4 0 .2 0 .8-.2 1.2z" />
      </svg>
      <span className="hidden sm:inline">How can I help?</span>
    </a>
  );
}
