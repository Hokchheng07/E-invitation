"use client";

import { useActionState } from "react";
import { Download, FileText, ShieldCheck } from "lucide-react";
import { restoreBackup, type RestoreState } from "@/app/actions";

export function BackupCard({ last }: { last: { date: string; late: boolean } | null }) {
  const [state, action, pending] = useActionState<RestoreState, FormData>(restoreBackup, {});
  return (
    <section className="card mt-6 p-5">
      <h2 className="flex items-center gap-2 font-display text-lg text-gold"><ShieldCheck className="size-5" /> Backup</h2>
      <p className={`mt-3 text-sm ${last && !last.late ? "text-cream/85" : "text-sakura"}`}>
        {last ? `Last automatic backup: ${last.date}${last.late ? ". This is too old: the daily backup has stopped." : ""}` : "No automatic backup found yet."}
      </p>
      <p className="mt-1 text-sm text-muted">Download a copy every week, and after adding many guests. It holds guest names and links, so keep it private.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <a href="/dashboard/backup" download className="inline-flex items-center gap-2 rounded-full bg-gold px-4 py-2.5 text-sm font-semibold text-plum">
          <Download className="size-4" /> Download backup
        </a>
        <a href="/dashboard/backup/pdf" download className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-4 py-2.5 text-sm text-gold">
          <FileText className="size-4" /> Download PDF
        </a>
      </div>
      <p className="mt-2 text-xs text-muted">The PDF is for reading and printing. Only the backup file can restore guests.</p>
      <details className="mt-4 border-t border-gold/10 pt-4">
        <summary className="cursor-pointer text-sm text-muted">Restore from a backup file</summary>
        <p className="mt-2 text-sm text-muted">Adds guests and replies that are missing. Guests already in the list are not changed.</p>
        <form action={action} className="mt-3 flex flex-wrap items-center gap-3">
          <input type="file" name="backup" accept=".json,application/json" required aria-label="Backup file" className="max-w-full text-sm text-cream/85" />
          <button disabled={pending} className="rounded-full border border-gold/40 px-4 py-2 text-sm text-gold disabled:opacity-60">{pending ? "…" : "Restore"}</button>
        </form>
      </details>
      {state.done && <p role="status" className="mt-3 text-sm text-gold">{state.done}</p>}
      {state.error && <p role="alert" className="mt-3 text-sm text-sakura">{state.error}</p>}
    </section>
  );
}
