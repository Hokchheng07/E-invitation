"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";

// Loads the Google Maps iframe only when the guest taps, keeping the page light.
export function MapEmbed({ lat, lng, label }: { lat: number; lng: number; label: string }) {
  const [show, setShow] = useState(false);
  return show ? (
    <iframe title={`Map: ${label}`} src={`https://www.google.com/maps?q=${lat},${lng}&z=16&output=embed`} className="aspect-[4/3] w-full rounded-2xl border-0" loading="lazy" />
  ) : (
    <button onClick={() => setShow(true)} className="grid aspect-[4/3] w-full place-items-center rounded-2xl border border-gold/25 bg-[radial-gradient(circle_at_50%_45%,rgba(216,180,106,.18),transparent_60%)] text-gold">
      <span className="flex flex-col items-center gap-2"><MapPin className="size-8" /><span className="text-sm">ចុចដើម្បីមើលផែនទី · Tap to load map</span></span>
    </button>
  );
}
