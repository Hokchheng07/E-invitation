"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { Photo } from "@/lib/assets";

// Photos are laid out in clean rows by shape: a landscape photo fills a row on its own,
// portrait photos sit side by side in pairs. Every photo shows whole and every row lines up.
// The first rows show at once; the rest open with "see all" to keep the page short.
type Row = Photo[];
const FIRST_ROWS = 6;

function toRows(photos: Photo[]): Row[] {
  const rows: Row[] = [];
  const left = [...photos];
  while (left.length) {
    const p = left.shift()!;
    if (p.width >= p.height) {
      rows.push([p]);
      continue;
    }
    const mate = left.findIndex((q) => q.width < q.height);
    rows.push(mate === -1 ? [p] : [p, left.splice(mate, 1)[0]]);
  }
  return rows;
}

export function Gallery({ photos }: { photos: Photo[] }) {
  const rows = useMemo(() => toRows(photos), [photos]);
  const ordered = useMemo(() => rows.flat(), [rows]);
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const shown = all ? rows : rows.slice(0, FIRST_ROWS);
  let n = 0;
  return (
    <>
      <div className="flex flex-col gap-2.5">
        {shown.map((row) => (
          <div key={row[0].src} className={`flex gap-2.5 ${row.length === 1 && row[0].width < row[0].height ? "mx-auto w-2/3" : ""}`}>
            {row.map((p) => {
              const i = n++;
              return (
                <button
                  key={p.src}
                  onClick={() => setOpen(i)}
                  style={{ flex: p.width / p.height }}
                  className="group relative min-w-0 overflow-hidden rounded-xl bg-plum-raised ring-1 ring-gold/15"
                  aria-label={`Open photo ${i + 1} of ${ordered.length}`}
                >
                  <Image
                    src={p.src}
                    alt={`Wedding photo ${i + 1}`}
                    width={p.width}
                    height={p.height}
                    quality={90}
                    sizes={row.length === 1 && p.width >= p.height ? "(max-width: 640px) 100vw, 576px" : "(max-width: 640px) 50vw, 288px"}
                    className="h-auto w-full transition duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </button>
              );
            })}
          </div>
        ))}
      </div>
      {!all && rows.length > FIRST_ROWS && (
        <button
          onClick={() => setAll(true)}
          className="mx-auto mt-6 flex items-center gap-2 rounded-full border border-gold/40 px-6 py-2.5 text-sm text-gold transition hover:bg-gold/10"
        >
          មើលរូបភាពទាំងអស់ · See all {ordered.length} photos
        </button>
      )}
      {open !== null && <Viewer photos={ordered} start={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function Viewer({ photos, start, onClose }: { photos: Photo[]; start: number; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(start);
  // Full-size images load only for the current photo and its neighbours, then stay.
  const [seen, setSeen] = useState(() => new Set([start - 1, start, start + 1]));

  useLayoutEffect(() => {
    const d = dialog.current, t = track.current;
    if (!d || !t) return;
    d.showModal();
    t.scrollLeft = start * t.clientWidth;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = before;
    };
  }, [start]);

  const go = useCallback((n: number) => {
    const t = track.current;
    if (!t) return;
    const to = Math.max(0, Math.min(photos.length - 1, n));
    t.scrollTo({ left: to * t.clientWidth, behavior: "smooth" });
  }, [photos.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(i + 1);
      if (e.key === "ArrowLeft") go(i - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, i]);

  const onScroll = () => {
    const t = track.current;
    if (!t) return;
    const n = Math.round(t.scrollLeft / t.clientWidth);
    if (n === i) return;
    setI(n);
    setSeen((s) => (s.has(n - 1) && s.has(n + 1) ? s : new Set([...s, n - 1, n, n + 1])));
  };

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-label="Photo viewer"
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-black/95 p-0 text-cream backdrop:bg-black"
    >
      <div
        ref={track}
        onScroll={onScroll}
        className="flex h-full snap-x snap-mandatory overflow-x-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {photos.map((p, n) => (
          <div key={p.src} className="relative h-full w-full shrink-0 snap-center snap-always">
            {seen.has(n) && (
              <Image src={p.src} alt={`Wedding photo ${n + 1}`} fill quality={90} sizes="100vw" priority={n === start} className="object-contain" />
            )}
          </div>
        ))}
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/60 to-transparent px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-8">
        <span className="font-serif text-sm tracking-widest text-cream/90 tabular-nums">{i + 1} / {photos.length}</span>
        <button onClick={onClose} className="pointer-events-auto grid size-11 place-items-center rounded-full bg-white/10 text-cream backdrop-blur" aria-label="Close">
          <X className="size-5" />
        </button>
      </div>

      {/* Arrows for mouse and keyboard users; on phones people swipe. */}
      <button onClick={() => go(i - 1)} disabled={i === 0} className="absolute top-1/2 left-3 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-cream backdrop-blur disabled:opacity-0 sm:grid" aria-label="Previous photo">
        <ChevronLeft />
      </button>
      <button onClick={() => go(i + 1)} disabled={i === photos.length - 1} className="absolute top-1/2 right-3 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-cream backdrop-blur disabled:opacity-0 sm:grid" aria-label="Next photo">
        <ChevronRight />
      </button>
    </dialog>
  );
}
