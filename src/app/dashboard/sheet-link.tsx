"use client";

import { useState } from "react";
import { Check, Copy, Sheet } from "lucide-react";

// Shows the formula that pulls the live guest list into a Google Sheet.
export function SheetLink({ url }: { url: string }) {
  const formula = `=IMPORTDATA("${url}")`;
  const [copied, setCopied] = useState(false);
  return (
    <section className="card mt-6 p-5">
      <h2 className="flex items-center gap-2 font-display text-lg text-gold"><Sheet className="size-5" /> Google Sheets</h2>
      <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-cream/85">
        <li>Open a new Google Sheet (sheets.new).</li>
        <li>Click cell A1 and paste the formula below.</li>
        <li>The guest list appears and refreshes on its own about once an hour.</li>
      </ol>
      <div className="mt-3 flex items-center gap-2">
        <code className="min-w-0 flex-1 truncate rounded-xl border border-gold/25 bg-plum-deep/70 px-3 py-2.5 text-xs text-gold-soft">{formula}</code>
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(formula);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          }}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-gold px-4 py-2.5 text-sm font-semibold text-plum"
        >
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />} {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <p className="mt-2 text-xs text-muted">Keep this link private: anyone with it can see the guest list. The sheet is read-only; add and edit guests here.</p>
    </section>
  );
}
