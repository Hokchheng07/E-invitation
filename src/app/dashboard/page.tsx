import Link from "next/link";
import { requireCouple, sheetKey } from "@/lib/auth";
import { listGuestsWithStatus, storageMode } from "@/lib/guests";
import { latestDailyBackup } from "@/lib/backup";
import { siteUrl, wedding } from "@/lib/wedding";
import { logout } from "@/app/actions";
import { AddGuest } from "./add-guest";
import { GuestList } from "./guest-list";
import { BackupCard } from "./backup-card";
import { SheetLink } from "./sheet-link";

export const metadata = { title: "Dashboard", robots: { index: false } };

export default async function Dashboard() {
  await requireCouple();
  const [{ guests, deleted }, lastBackup] = await Promise.all([listGuestsWithStatus(), latestDailyBackup()]);
  const stats = {
    invited: guests.length,
    viewed: guests.filter((g) => g.viewed).length,
    yes: guests.filter((g) => g.rsvp === "yes").length,
    heads: guests.reduce((n, g) => n + (g.rsvp === "yes" ? g.party_size ?? 1 : 0), 0),
    no: guests.filter((g) => g.rsvp === "no").length,
  };
  return (
    <main className="plum-glow min-h-dvh px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl text-gold">{wedding.coupleShortKm}</h1>
            <p className="text-sm text-muted">Guest links · {wedding.dateEn}</p>
          </div>
          <div className="flex gap-2">
            <Link href="/dashboard/content" className="rounded-full bg-gold px-4 py-2 text-sm font-semibold text-plum">Edit invitation</Link>
            <form action={logout}><button className="rounded-full border border-gold/40 px-4 py-2 text-sm text-gold">Sign out</button></form>
          </div>
        </header>

        {storageMode() === "local-file" && (
          <p className="mt-4 rounded-xl border border-sakura/40 bg-sakura/10 px-4 py-2 text-sm text-sakura">
            Demo storage: guests are saved in <code>.data/guests.json</code>. Add your Supabase keys to <code>.env.local</code> to use the real database.
          </p>
        )}

        <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {[
            ["Invited", stats.invited],
            ["Opened", stats.viewed],
            ["Attending", stats.yes],
            ["Head count", stats.heads],
            ["Declined", stats.no],
          ].map(([label, n]) => (
            <div key={label} className="card p-4">
              <p className="font-serif text-3xl text-cream">{n}</p>
              <p className="text-xs tracking-wide text-muted uppercase">{label}</p>
            </div>
          ))}
        </section>

        <AddGuest siteUrl={siteUrl} />
        <GuestList guests={guests} deleted={deleted} siteUrl={siteUrl} />
        <SheetLink url={`${siteUrl}/api/sheet/${sheetKey()}`} />
        <BackupCard last={lastBackup} />
      </div>
    </main>
  );
}
