"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { Check, Copy, Download } from "lucide-react";
import { reportGift } from "@/app/actions";
import { wedding } from "@/lib/wedding";

export function GiftPanel({ slug, hasQr }: { slug?: string; hasQr: boolean }) {
  const [copied, setCopied] = useState(false);
  const [reported, setReported] = useState(false);
  const [pending, start] = useTransition();
  const { bank, holder, account } = wedding.gift;
  return (
    <div className="text-center">
      <div className="mx-auto w-56 rounded-2xl bg-white p-3 shadow-lg">
        {hasQr ? (
          <Image src="/gift-qr.png" alt="KHQR code for the wedding gift" width={440} height={617} className="h-auto w-full" />
        ) : (
          <div className="grid aspect-square place-items-center rounded-xl border-2 border-dashed border-plum/30 p-4 text-sm text-plum">
            KHQR goes here
            <span className="text-xs text-plum/60">public/gift-qr.png</span>
          </div>
        )}
      </div>
      <p className="mt-4 font-semibold text-gold">{bank}</p>
      <p className="text-cream">{holder}</p>
      <div className="mt-2 flex items-center justify-center gap-2">
        <span className="font-serif text-lg tracking-wider">{account}</span>
        <button
          onClick={async () => {
            await navigator.clipboard.writeText(account.replace(/\s/g, ""));
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          }}
          className="rounded-full border border-gold/40 p-2 text-gold"
          aria-label="Copy account number"
        >
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
        </button>
      </div>
      <div className="mt-5 flex justify-center gap-2">
        {hasQr && (
          <a href="/gift-qr.png" download="wedding-gift-khqr.png" className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-4 py-2 text-sm text-gold">
            <Download className="size-4" /> រក្សាទុក QR
          </a>
        )}
        {slug && (
          <button
            disabled={pending || reported}
            onClick={() => start(async () => { await reportGift(slug); setReported(true); })}
            className="rounded-full bg-gold px-4 py-2 text-sm font-semibold text-plum disabled:opacity-60"
          >
            {reported ? "អរគុណ · Thank you" : "បានផ្ញើរួច · Already sent"}
          </button>
        )}
      </div>
    </div>
  );
}
