"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Check, Copy, Send, Share2 } from "lucide-react";
import { addGuest, type AddGuestState } from "@/app/actions";
import { groupLabels, sideLabels } from "@/lib/sides";
import { inviteMessage, telegramLink } from "./share";

export function AddGuest({ siteUrl }: { siteUrl: string }) {
  const [state, action, pending] = useActionState<AddGuestState, FormData>(addGuest, { ok: false });
  const [copied, setCopied] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const url = state.guest ? `${siteUrl}/i/${state.guest.slug}` : "";

  useEffect(() => {
    if (!state.ok || !url) return;
    form.current?.reset();
    navigator.clipboard?.writeText(url).then(() => setCopied(true)).catch(() => {});
    const t = setTimeout(() => setCopied(false), 2500);
    return () => clearTimeout(t);
  }, [state, url]);

  const field = "w-full rounded-xl border border-gold/30 bg-plum-deep/70 px-3 py-2.5 text-cream focus:border-gold focus:outline-none";
  return (
    <section className="card mt-6 p-5">
      <h2 className="font-display text-lg text-gold">បន្ថែមភ្ញៀវ · Add a guest</h2>
      <form ref={form} action={action} className="mt-4 grid gap-3 sm:grid-cols-6">
        <label className="sm:col-span-3">
          <span className="mb-1 block text-xs text-muted">Name shown on the invitation</span>
          <input name="display_name" required maxLength={60} placeholder="ពូពៅ or Uncle Pov" className={field} autoFocus />
        </label>
        <label className="sm:col-span-3">
          <span className="mb-1 block text-xs text-muted">Name in the link (optional, Latin letters)</span>
          <input name="link_name" maxLength={32} placeholder="pou-pov" className={field} />
        </label>
        <label className="sm:col-span-3">
          <span className="mb-1 block text-xs text-muted">Side</span>
          <select name="side" className={field} defaultValue="both">
            {Object.entries(sideLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="sm:col-span-3">
          <span className="mb-1 block text-xs text-muted">Group</span>
          <select name="guest_group" required className={field} defaultValue="">
            <option value="" disabled>Choose a group</option>
            {Object.entries(groupLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="sm:col-span-3">
          <span className="mb-1 block text-xs text-muted">Greeting style</span>
          <select name="invite_style" className={field} defaultValue="A">
            <option value="A">A · សូមគោរពអញ្ជើញ (formal)</option>
            <option value="B">B · ជូនចំពោះ (short)</option>
            <option value="C">C · warm, for friends</option>
          </select>
        </label>
        <label className="sm:col-span-1">
          <span className="mb-1 block text-xs text-muted">Max people</span>
          <input name="party_max" type="number" min={1} max={20} defaultValue={2} className={field} />
        </label>
        <div className="flex items-end sm:col-span-2">
          <button disabled={pending} className="w-full rounded-xl bg-gold py-2.5 font-semibold text-plum disabled:opacity-60">{pending ? "…" : "Create link"}</button>
        </div>
      </form>
      {state.error && <p className="mt-3 text-sm text-sakura">{state.error}</p>}
      {state.ok && state.guest && (
        <div className="mt-4 rounded-2xl border border-gold/40 bg-plum-deep/70 p-4">
          <p className="text-sm text-muted">Link for <span className="text-cream">{state.guest.display_name}</span> {copied && <span className="text-gold">· copied</span>}</p>
          <p className="mt-1 break-all font-serif text-gold-soft">{url}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button onClick={() => navigator.clipboard.writeText(url).then(() => setCopied(true))} className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-4 py-2 text-sm text-gold">
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />} Copy link
            </button>
            <a href={telegramLink(state.guest.display_name, url)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#2AABEE] px-4 py-2 text-sm font-semibold text-white">
              <Send className="size-4" /> Telegram
            </a>
            <button
              onClick={() => navigator.share?.({ text: inviteMessage(state.guest!.display_name, url) }).catch(() => {})}
              className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-4 py-2 text-sm text-gold"
            >
              <Share2 className="size-4" /> Share…
            </button>
            <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-gold/20 px-4 py-2 text-sm text-muted">Preview</a>
          </div>
        </div>
      )}
    </section>
  );
}
