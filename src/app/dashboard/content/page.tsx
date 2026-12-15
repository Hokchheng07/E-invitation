import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireCouple } from "@/lib/auth";
import { getSiteContent } from "@/lib/site-content";
import { wedding } from "@/lib/wedding";
import { GalleryEditor, GiftEditor, PortraitEditor } from "./editors";

export const metadata = { title: "Edit invitation", robots: { index: false } };

export default async function ContentPage() {
  await requireCouple();
  const content = await getSiteContent();
  return (
    <main className="plum-glow min-h-dvh px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl text-gold">កែប្រែលិខិតអញ្ជើញ</h1>
            <p className="text-sm text-muted">Edit invitation · changes show on every guest link right away</p>
          </div>
          <Link href="/dashboard" className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-4 py-2 text-sm text-gold">
            <ArrowLeft className="size-4" /> Guests
          </Link>
        </header>

        <section className="card mt-6 p-5">
          <h2 className="font-display text-lg text-gold">រូបកូនកំលោះ និងកូនក្រមុំ · Portraits</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <PortraitEditor who="groom" label={`${wedding.groom.km} · Groom`} photo={content.groomPhoto} />
            <PortraitEditor who="bride" label={`${wedding.bride.km} · Bride`} photo={content.bridePhoto} />
          </div>
        </section>

        <GiftEditor gift={content.gift} />
        <GalleryEditor photos={content.gallery} />
      </div>
    </main>
  );
}
