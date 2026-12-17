import Image from "next/image";
import { Clock, ExternalLink, MapPin, Phone } from "lucide-react";
import { wedding, type InviteStyle } from "@/lib/wedding";
import { hasMusic } from "@/lib/assets";
import { getPublicContent } from "@/lib/site-content";
import { Experience } from "./experience";
import { Petals } from "./petals";
import { Divider, Monogram, SectionTitle } from "./ornaments";
import { Rsvp } from "./rsvp";
import { GiftPanel } from "./gift-panel";
import { BottomBar } from "./bottom-bar";
import { Gallery } from "./gallery";
import { Timeline } from "./timeline";
import { Countdown } from "./countdown";
import { MapEmbed } from "./map";

type Props = { guestName?: string; slug?: string; style?: InviteStyle; partyMax?: number };

const nav = [
  ["#home", "ដើម"],
  ["#schedule", "កម្មវិធី"],
  ["#gallery", "រូបភាព"],
  ["#venue", "ទីតាំង"],
  ["#rsvp", "RSVP"],
] as const;

export async function Invitation({ guestName, slug, style = "A", partyMax = 2 }: Props) {
  // Portraits, gallery and gift details can be changed from the dashboard.
  const content = await getPublicContent();
  const { venue } = wedding;
  return (
    <div className="plum-glow">
      <Petals />
      <Experience guestName={guestName} slug={slug} style={style} hasMusic={hasMusic()}>
        <header className="sticky top-0 z-20 border-b border-gold/15 bg-plum/85 backdrop-blur">
          <nav className="mx-auto flex max-w-xl items-center justify-between px-4 py-3 text-sm">
            {nav.map(([href, label]) => (
              <a key={href} href={href} className={label === "RSVP" ? "rounded-full bg-gold px-3 py-1 font-semibold text-plum" : "text-cream/85 hover:text-gold"}>{label}</a>
            ))}
          </nav>
        </header>

        <main className="mx-auto max-w-xl px-5 pb-32">
          {/* Home */}
          <section id="home" className="scroll-mt-16 pt-12 text-center">
            <p className="font-serif text-[11px] tracking-[0.4em] text-muted uppercase">The wedding of</p>
            <h2 className="gold-text mt-2 font-display text-3xl leading-[1.7]">សិរីមង្គលអាពាហ៍ពិពាហ៍</h2>
            <div className="mt-8 flex items-center justify-center gap-3">
              <Portrait src={content.groomPhoto.src} alt={wedding.groom.km} />
              <Monogram text={wedding.monogram} className="w-20 shrink-0" />
              <Portrait src={content.bridePhoto.src} alt={wedding.bride.km} />
            </div>
            <h1 className="mt-8 font-display text-[1.75rem] leading-[1.8] text-cream">
              {wedding.groom.km}
              <span className="block font-serif text-2xl text-gold">&amp;</span>
              {wedding.bride.km}
            </h1>
            <p className="mt-2 font-serif text-[13px] font-semibold tracking-[0.14em] text-gold-soft uppercase">{wedding.groom.en} &amp; {wedding.bride.en}</p>
            <Divider className="my-6" />
            <p className="text-gold-soft">{wedding.dateKm}</p>
            <p className="font-serif text-sm text-muted">{wedding.dateEn} · {wedding.timeEn}</p>
            <p className="mt-2 text-cream/90">{venue.km}</p>
            <Countdown dateISO={wedding.dateISO} />
            <p className="card mt-8 p-6 text-[15px] leading-loose whitespace-pre-line text-cream/90">{wedding.invitationKm}<span className="mt-3 block font-serif text-sm italic text-muted">{wedding.invitationEn}</span></p>
          </section>

          {/* Schedule */}
          <section id="schedule" className="scroll-mt-16 pt-20">
            <SectionTitle km="កាលវិភាគពិធី" en="Event schedule" />
            <Timeline steps={wedding.schedule} />
          </section>

          {/* Dress code */}
          <section id="dress-code" className="scroll-mt-16 pt-20">
            <SectionTitle km="ពណ៌សម្លៀកបំពាក់" en="Dress code colours" />
            <ul className="flex justify-center gap-3 sm:gap-4" aria-label="Dress code colours">
              {wedding.dressCode.map((c) => (
                // The gold ring keeps the dark navy and plum visible on the plum page.
                <li key={c.hex} className="size-14 rounded-full border-2 border-gold/60 sm:size-16" style={{ backgroundColor: c.hex }}>
                  <span className="sr-only">{c.name}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Gallery */}
          <section id="gallery" className="scroll-mt-16 pt-20">
            <SectionTitle km="រូបថតអនុស្សាវរីយ៍" en="Our gallery" eyebrow="Memories together" />
            <Gallery photos={content.gallery} />
          </section>

          {/* Venue */}
          <section id="venue" className="scroll-mt-16 pt-20">
            <SectionTitle km="ទីតាំងពិធី" en="Wedding venue" />
            <div className="card overflow-hidden p-3">
              <MapEmbed lat={venue.lat} lng={venue.lng} label={venue.en} />
              <div className="space-y-3 p-3">
                <p className="flex gap-2 text-cream"><MapPin className="mt-1 size-4 shrink-0 text-gold" />{venue.km}</p>
                <p className="font-serif text-sm text-gold-soft">{venue.en}</p>
                <p className="text-sm text-muted">{venue.addressKm} · {venue.addressEn}</p>
                <p className="flex items-center gap-2 text-sm"><Clock className="size-4 text-gold" />Arrive by {venue.arriveBy}</p>
                <a href={`tel:${venue.phone.replace(/\s/g, "")}`} className="flex items-center gap-2 text-sm"><Phone className="size-4 text-gold" />{venue.phone}</a>
                <a href={venue.mapsUrl} target="_blank" rel="noreferrer" className="mt-2 flex items-center justify-center gap-2 rounded-full bg-gold py-3 font-semibold text-plum">
                  <ExternalLink className="size-4" /> Open in Google Maps
                </a>
              </div>
            </div>
          </section>

          {/* RSVP */}
          <section id="rsvp" className="scroll-mt-16 pt-20">
            <SectionTitle km="ការឆ្លើយតប" en="Will you attend?" eyebrow="RSVP" />
            <Rsvp slug={slug} guestName={guestName} partyMax={partyMax} />
            {/* Gift KHQR, shown on the page right below the RSVP form. */}
            {content.gift && <div id="gift" className="card mt-6 scroll-mt-16 p-6">
              <p className="text-center font-display text-xl text-gold">ចំណងដៃ · Gift</p>
              <p className="mt-2 mb-5 text-center text-sm text-cream/85">វត្តមានរបស់អ្នកគឺជាអំណោយដ៏មានតម្លៃបំផុត។<br /><span className="font-serif italic text-muted">Your presence is the greatest gift.</span></p>
              <GiftPanel slug={slug} gift={content.gift} />
            </div>}
          </section>

          {/* Thank you */}
          <section className="pt-20 text-center">
            <SectionTitle km="សូមអរគុណ" en="Thank you" />
            <p className="text-cream/90">វត្តមានរបស់លោកអ្នក គឺជាកិត្តិយសដ៏ធំធេងសម្រាប់ក្រុមគ្រួសារយើងខ្ញុំ។</p>
            <p className="mt-2 font-serif text-sm italic text-muted">Your presence would be the greatest gift of all.</p>
            <p className="gold-text mt-6 font-display text-lg leading-loose">{wedding.coupleShortKm}</p>
            <p className="mt-12 font-serif text-xs text-muted">
              Made with <span role="img" aria-label="love" className="mx-0.5">❤️</span> by{" "}
              <a href="https://web.facebook.com/hok.chheng.79/" target="_blank" rel="noopener noreferrer" className="text-gold-soft underline decoration-gold/40 underline-offset-2 hover:text-gold">Hok Chheng</a>
            </p>
          </section>
        </main>
        <BottomBar />
      </Experience>
    </div>
  );
}

function Portrait({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="relative size-24 shrink-0 rounded-full border-2 border-gold/70 p-1 shadow-[0_0_30px_rgba(216,180,106,.25)] sm:size-28">
      <Image src={src} alt={alt} width={224} height={224} quality={90} className="size-full rounded-full object-cover" />
    </div>
  );
}
