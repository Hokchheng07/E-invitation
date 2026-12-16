"use client";

import { useMemo, useState, useTransition } from "react";
import { Copy, Check, Send, Trash2 } from "lucide-react";
import type { GuestWithStatus } from "@/lib/guests";
import { removeGuest } from "@/app/actions";
import { groupLabels, sideLabels } from "@/lib/sides";
import { telegramLink } from "./share";

function Status({ g }: { g: GuestWithStatus }) {
  if (g.rsvp === "yes") return <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-xs text-emerald-300">Attending · {g.party_size}</span>;
  if (g.rsvp === "no") return <span className="rounded-full bg-sakura/15 px-2 py-0.5 text-xs text-sakura">Declined</span>;
  if (g.viewed) return <span className="rounded-full bg-gold/15 px-2 py-0.5 text-xs text-gold">Opened</span>;
  return <span className="rounded-full bg-white/5 px-2 py-0.5 text-xs text-muted">Sent</span>;
}

export function GuestList({ guests, siteUrl }: { guests: GuestWithStatus[]; siteUrl: string }) {
  const [q, setQ] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [, start] = useTransition();
  const shown = useMemo(() => guests.filter((g) => g.display_name.toLowerCase().includes(q.toLowerCase()) || g.slug.includes(q.toLowerCase())), [guests, q]);

  return (
    <section className="card mt-6 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-lg text-gold">បញ្ជីភ្ញៀវ · Guests</h2>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="rounded-full border border-gold/30 bg-plum-deep/70 px-4 py-2 text-sm text-cream focus:outline-none" />
      </div>
      {shown.length === 0 ? (
        <p className="mt-6 text-center text-sm text-muted">No guests yet. Add the first one above.</p>
      ) : (
        <ul className="mt-4 divide-y divide-gold/10">
          {shown.map((g) => {
            const url = `${siteUrl}/i/${g.slug}`;
            return (
              <li key={g.id} className="flex flex-wrap items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 text-cream">{g.display_name} <Status g={g} />{g.gift && <span className="rounded-full bg-gold/15 px-2 py-0.5 text-xs text-gold">Gift reported</span>}</p>
                  <p className="truncate font-serif text-xs text-muted">{sideLabels[g.side]} · {groupLabels[g.guest_group]} · style {g.invite_style} · /i/{g.slug}</p>
                  {g.last_message && <p className="mt-1 text-sm text-cream/80 italic">“{g.last_message}”</p>}
                </div>
                <div className="flex gap-1.5">
                  <button onClick={() => navigator.clipboard.writeText(url).then(() => { setCopied(g.id); setTimeout(() => setCopied(null), 1500); })} className="rounded-full border border-gold/30 p-2 text-gold" aria-label={`Copy link for ${g.display_name}`}>
                    {copied === g.id ? <Check className="size-4" /> : <Copy className="size-4" />}
                  </button>
                  <a href={telegramLink(g.display_name, url)} target="_blank" rel="noreferrer" className="rounded-full border border-gold/30 p-2 text-gold" aria-label={`Send ${g.display_name} on Telegram`}><Send className="size-4" /></a>
                  <button onClick={() => confirm(`Delete ${g.display_name}?`) && start(() => removeGuest(g.id))} className="rounded-full border border-sakura/30 p-2 text-sakura" aria-label={`Delete ${g.display_name}`}><Trash2 className="size-4" /></button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
