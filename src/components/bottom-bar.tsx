"use client";

import { useState } from "react";
import { CalendarPlus, Gift, Share2 } from "lucide-react";
import { Sheet } from "./sheet";
import { GiftPanel } from "./gift-panel";

export function BottomBar({ slug, hasQr }: { slug?: string; hasQr: boolean }) {
  const [gift, setGift] = useState(false);
  const share = async () => {
    const url = window.location.href;
    if (navigator.share) await navigator.share({ url, title: document.title }).catch(() => {});
    else await navigator.clipboard.writeText(url);
  };
  const btn = "grid size-12 place-items-center rounded-full border border-gold/40 bg-plum-deep/90 text-gold backdrop-blur";
  return (
    <>
      <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-2 bg-gradient-to-t from-plum-deep via-plum-deep/90 to-transparent px-4 pt-6 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <button onClick={() => setGift(true)} className={btn} aria-label="Wedding gift"><Gift className="size-5" /></button>
        <button onClick={share} className={btn} aria-label="Share invitation"><Share2 className="size-5" /></button>
        <a href="/api/calendar" className={btn} aria-label="Add to calendar"><CalendarPlus className="size-5" /></a>
        <a href="#rsvp" className="ml-auto flex-1 rounded-full bg-gold py-3 text-center font-semibold text-plum shadow-[0_6px_24px_rgba(216,180,106,.35)]">RSVP · សូមបញ្ជាក់</a>
      </nav>
      <Sheet open={gift} onClose={() => setGift(false)} title="Wedding gift">
        <p className="text-center font-display text-xl text-gold">ចងដៃ · Gift</p>
        <p className="mt-2 mb-5 text-center text-sm text-cream/85">វត្តមានរបស់អ្នកគឺជាអំណោយដ៏មានតម្លៃបំផុត។<br /><span className="font-serif italic text-muted">Your presence is the greatest gift.</span></p>
        <GiftPanel slug={slug} hasQr={hasQr} />
      </Sheet>
    </>
  );
}
