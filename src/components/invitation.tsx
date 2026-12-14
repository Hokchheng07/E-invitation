import Image from "next/image";
import { Clock, ExternalLink, MapPin, Phone } from "lucide-react";
import { wedding, type InviteStyle } from "@/lib/wedding";
import { galleryPhotos, hasGiftQr, hasMusic } from "@/lib/assets";
import { Experience } from "./experience";
import { Petals } from "./petals";
import { Divider, Monogram, SectionTitle } from "./ornaments";
import { Rsvp } from "./rsvp";
import { BottomBar } from "./bottom-bar";
import { Gallery } from "./gallery";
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
  const qr = hasGiftQr();
  const photos = await galleryPhotos([wedding.coverPhoto, wedding.groom.photo, wedding.bride.photo]);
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
            {guestName && <p className="text-gold-soft">{guestName} ត្រូវបានគោរពអញ្ជើញចូលរួម</p>}
            <p className="mt-3 font-serif text-[11px] tracking-[0.4em] text-muted uppercase">The wedding of</p>
            <h2 className="gold-text mt-2 font-display text-3xl leading-[1.7]">សិរីមង្គលអាពាហ៍ពិពាហ៍</h2>
            <div className="mt-8 flex items-center justify-center gap-3">
              <Portrait src={wedding.groom.photo} alt={wedding.groom.km} />
              <Monogram text={wedding.monogram} className="w-20 shrink-0" />
              <Portrait src={wedding.bride.photo} alt={wedding.bride.km} />
            </div>
            <h1 className="mt-8 font-display text-[1.75rem] leading-[1.8] text-cream">
              {wedding.groom.km}
              <span className="block font-serif text-2xl text-gold">&amp;</span>
              {wedding.bride.km}
            </h1>
            <p className="mt-1 font-serif text-xs tracking-[0.3em] text-muted uppercase">{wedding.groom.en} &amp; {wedding.bride.en}</p>
            <Divider className="my-6" />
            <p className="text-gold-soft">{wedding.dateKm}</p>
            <p className="font-serif text-sm text-muted">{wedding.dateEn} · {wedding.timeEn}</p>
            <p className="mt-2 text-cream/90">{venue.km}</p>
            <p className="card mt-8 p-6 text-[15px] leading-loose text-cream/90">{wedding.invitationKm}<span className="mt-3 block font-serif text-sm italic text-muted">{wedding.invitationEn}</span></p>
          </section>

          {/* Schedule */}
          <section id="schedule" className="scroll-mt-16 pt-20">
            <SectionTitle km="កាលវិភាគពិធី" en="Event schedule" />
            <ol className="relative space-y-4 border-l border-gold/30 pl-6">
              {wedding.schedule.map((s) => (
                <li key={s.time} className="relative">
                  <span className="absolute top-5 -left-[31px] size-3 rounded-full border-2 border-gold bg-plum" />
                  <div className="card p-4">
                    <p className="inline-block rounded-full bg-gold/15 px-3 py-0.5 font-serif text-xs text-gold">{s.time}</p>
                    <p className="mt-2 text-cream">{s.km}</p>
                    <p className="font-serif text-sm italic text-muted">{s.en}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Gallery */}
          <section id="gallery" className="scroll-mt-16 pt-20">
            <SectionTitle km="រូបថតអនុស្សាវរីយ៍" en="Our gallery" eyebrow="Memories together" />
            <Gallery photos={photos} />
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
                <a href={`https://www.google.com/maps/search/?api=1&query=${venue.lat},${venue.lng}`} target="_blank" rel="noreferrer" className="mt-2 flex items-center justify-center gap-2 rounded-full bg-gold py-3 font-semibold text-plum">
                  <ExternalLink className="size-4" /> Open in Google Maps
                </a>
              </div>
            </div>
          </section>

          {/* RSVP */}
          <section id="rsvp" className="scroll-mt-16 pt-20">
            <SectionTitle km="ការឆ្លើយតប" en="Will you attend?" eyebrow="RSVP" />
            <Rsvp slug={slug} guestName={guestName} partyMax={partyMax} hasQr={qr} />
          </section>

          {/* Thank you */}
          <section className="pt-20 text-center">
            <SectionTitle km="សូមអរគុណ" en="Thank you" />
            <p className="text-cream/90">វត្តមានរបស់លោកអ្នក គឺជាកិត្តិយសដ៏ធំធេងសម្រាប់ក្រុមគ្រួសារយើងខ្ញុំ។</p>
            <p className="mt-2 font-serif text-sm italic text-muted">Your presence would be the greatest gift of all.</p>
            <p className="gold-text mt-6 font-display text-lg leading-loose">{wedding.coupleShortKm}</p>
          </section>
        </main>
        <BottomBar slug={slug} hasQr={qr} />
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
