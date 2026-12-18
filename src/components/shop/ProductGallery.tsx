"use client";

import Image from "next/image";
import { useState } from "react";

type Img = { url: string; alt: string | null };

function youtubeEmbedUrl(raw: string | null): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw);
    let id = "";
    if (u.hostname.includes("youtu.be")) id = u.pathname.slice(1);
    else if (u.hostname.includes("youtube.com")) id = u.searchParams.get("v") || u.pathname.split("/embed/")[1] || "";
    id = id.split(/[?&/]/)[0];
    if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return null;
    // Privacy-enhanced YouTube embed (fewer tracking cookies for UK GDPR)
    return `https://www.youtube-nocookie.com/embed/${id}`;
  } catch {
    return null;
  }
}

export function ProductGallery({ images, name, videoUrl }: { images: Img[]; name: string; videoUrl: string | null }) {
  const safeImages = images.length > 0 ? images : [{ url: "/images/placeholder.svg", alt: name }];
  const embed = youtubeEmbedUrl(videoUrl);
  const [active, setActive] = useState(0);
  const [showVideo, setShowVideo] = useState(false);

  return (
    <div className="space-y-4">
      <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-sand">
        {showVideo && embed ? (
          <iframe
            src={embed}
            title={`${name} video`}
            className="h-full w-full"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            sandbox="allow-scripts allow-same-origin allow-presentation"
          />
        ) : (
          <Image
            src={safeImages[active].url}
            alt={safeImages[active].alt || name}
            fill
            priority
            sizes="(min-width:1024px) 50vw, 100vw"
            className="object-cover object-top"
          />
        )}
      </div>

      {(safeImages.length > 1 || embed) && (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {safeImages.map((img, i) => (
            <button
              key={img.url + i}
              type="button"
              onClick={() => { setShowVideo(false); setActive(i); }}
              className={`relative h-24 w-20 flex-none overflow-hidden rounded border-2 ${
                !showVideo && active === i ? "border-maroon" : "border-transparent"
              }`}
              aria-label={`View image ${i + 1}`}
            >
              <Image src={img.url} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
          {embed && (
            <button
              type="button"
              onClick={() => setShowVideo(true)}
              className={`flex h-24 w-20 flex-none flex-col items-center justify-center rounded border-2 bg-ink text-white text-[10px] uppercase tracking-wider ${
                showVideo ? "border-maroon" : "border-transparent"
              }`}
            >
              <span>▶ Video</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
