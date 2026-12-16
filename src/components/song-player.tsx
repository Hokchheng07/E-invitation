"use client";

import { useState } from "react";
import { Music, X } from "lucide-react";

// A music button; tapping it plays the couple's song in the official YouTube player, docked in the corner.
// YouTube's rules: the player stays visible and at least 200x200 px while it plays, so closing it
// also stops the song. Phones may refuse to start sound on their own; the guest then taps play.
export function SongPlayer({ youtubeId, title }: { youtubeId: string; title: string }) {
  const [show, setShow] = useState(false);
  if (!show) {
    return (
      <button
        onClick={() => setShow(true)}
        className="fixed right-4 bottom-24 z-30 grid size-12 place-items-center rounded-full border border-gold/50 bg-plum-deep/90 text-gold backdrop-blur"
        aria-label={`Play our song: ${title}`}
      >
        <Music className="size-5" />
      </button>
    );
  }
  return (
    <div className="fixed right-3 bottom-24 z-30 w-[202px] overflow-hidden rounded-2xl border border-gold/50 bg-plum-deep">
      <div className="flex items-center gap-2 pl-3 text-gold">
        <Music className="size-3.5 shrink-0" />
        <p className="min-w-0 flex-1 truncate text-xs">{title}</p>
        <button onClick={() => setShow(false)} className="grid size-10 shrink-0 place-items-center" aria-label="Close the song"><X className="size-4" /></button>
      </div>
      <iframe
        title={title}
        src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&playsinline=1&loop=1&playlist=${youtubeId}`}
        width={200}
        height={200}
        allow="autoplay; encrypted-media"
        referrerPolicy="strict-origin-when-cross-origin"
        className="block border-0"
      />
    </div>
  );
}
