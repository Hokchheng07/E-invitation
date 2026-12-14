"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Music, Pause } from "lucide-react";
import { Corner, Monogram } from "./ornaments";
import { markViewed } from "@/app/actions";
import { inviteWording, wedding, type InviteStyle } from "@/lib/wedding";

type Props = { guestName?: string; slug?: string; style: InviteStyle; hasMusic: boolean; children: React.ReactNode };

// Loading screen -> cover -> invitation. The loader and cover are in the server
// HTML, so the guest's name paints before any JavaScript runs.
export function Experience({ guestName, slug, style, hasMusic, children }: Props) {
  const [loaded, setLoaded] = useState(false);
  const [opened, setOpened] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const w = inviteWording[style];

  const [imgReady, setImgReady] = useState(false);
  const mountedAt = useRef(0);
  useEffect(() => {
    mountedAt.current = performance.now();
    const cap = setTimeout(() => setLoaded(true), 2600);
    return () => clearTimeout(cap);
  }, []);
  useEffect(() => {
    if (!imgReady) return;
    const wait = Math.max(0, 1400 - (performance.now() - mountedAt.current));
    const t = setTimeout(() => setLoaded(true), wait);
    return () => clearTimeout(t);
  }, [imgReady]);

  useEffect(() => {
    if (!slug) return;
    const t = setTimeout(() => markViewed(slug).catch(() => {}), 1500);
    return () => clearTimeout(t);
  }, [slug]);

  useEffect(() => {
    document.documentElement.style.overflow = opened ? "" : "hidden";
  }, [opened]);

  const open = () => {
    setOpened(true);
    if (hasMusic && audio.current) {
      audio.current.volume = 0.6;
      audio.current.play().then(() => setPlaying(true)).catch(() => {});
    }
    requestAnimationFrame(() => document.getElementById("home")?.scrollIntoView({ behavior: "instant" as ScrollBehavior }));
  };

  return (
    <>
      {/* 1. Loading screen with the guest's name */}
      <div className="loader fixed inset-0 z-50 grid place-items-center plum-glow px-8 text-center" data-done={loaded} aria-hidden={loaded}>
        <div className="flex max-w-sm flex-col items-center">
          <Monogram text={wedding.monogram} animate className="w-24" />
          {guestName ? (
            <>
              {w.above && <p className="mt-8 animate-fade-up delay-1 text-base text-gold-soft">{w.above}</p>}
              <p className="gold-text mt-3 animate-fade-up delay-2 font-display text-4xl leading-[1.6]">{guestName}</p>
              <p className="mt-3 animate-fade-up delay-3 text-[15px] leading-relaxed text-cream/90">{w.below}</p>
              <p className="mt-2 animate-fade-up delay-3 font-serif text-sm italic text-muted">{w.en}</p>
            </>
          ) : (
            <p className="gold-text mt-8 animate-fade-up delay-1 font-display text-2xl leading-[1.7]">លិខិតអញ្ជើញ</p>
          )}
          <div className="mt-8 h-px w-40 overflow-hidden bg-gold/15">
            <div className="loader-line h-full w-full bg-gold" />
          </div>
        </div>
      </div>

      {/* 2. Cover */}
      <section
        className={`fixed inset-0 z-30 transition-[opacity,transform,visibility] duration-[900ms] ease-[cubic-bezier(.6,0,.2,1)] ${opened ? "invisible -translate-y-full opacity-0" : ""}`}
        aria-hidden={opened}
      >
        <Image src={wedding.coverPhoto} alt="" fill priority quality={90} sizes="100vw" onLoad={() => setImgReady(true)} className="object-cover object-center" />
        {/* Keep the photo clear: shade only the top and bottom edges, plus a soft dim behind the text. */}
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(34_18_31/.75)_0%,transparent_28%,transparent_55%,rgb(34_18_31/.92)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_45%_at_50%_52%,rgb(0_0_0/.28),transparent_75%)]" />
        <Corner className="absolute top-3 left-3 w-16 sm:w-24" />
        <Corner className="absolute top-3 right-3 w-16 -scale-x-100 sm:w-24" />
        <Corner className="absolute bottom-3 left-3 w-16 -scale-y-100 sm:w-24" />
        <Corner className="absolute right-3 bottom-3 w-16 -scale-100 sm:w-24" />
        <div className="relative flex h-full flex-col items-center justify-center px-6 text-center">
          {guestName && (
            // The guest's own name leads the cover, so each link feels written for one person.
            <div className="mb-6 flex animate-fade-up flex-col items-center">
              <p className="text-[15px] text-gold-soft [text-shadow:0_1px_8px_rgb(0_0_0/.6)]">ជូនចំពោះ</p>
              <p className="gold-text mt-1 max-w-[20rem] font-display text-[1.7rem] leading-[1.9] text-balance drop-shadow-[0_2px_10px_rgba(0,0,0,.65)]">
                {guestName}
              </p>
              <div className="mt-1 flex items-center gap-2 text-gold/80" aria-hidden>
                <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold/80" />
                <span className="size-1.5 rotate-45 bg-gold/80" />
                <span className="h-px w-10 bg-gradient-to-l from-transparent to-gold/80" />
              </div>
            </div>
          )}
          <Monogram text={wedding.monogram} className={`float-slow drop-shadow-[0_4px_18px_rgba(0,0,0,.4)] ${guestName ? "w-16" : "w-24"}`} />
          <p className="mt-4 font-display text-lg text-gold-soft">សិរីមង្គលអាពាហ៍ពិពាហ៍</p>
          <h1 className="mt-3 font-display text-[1.9rem] leading-[1.7] text-cream [text-shadow:0_2px_14px_rgb(0_0_0/.55)] sm:text-4xl">
            {wedding.groom.km}
            <span className="block font-serif text-2xl text-gold">&amp;</span>
            {wedding.bride.km}
          </h1>
          <p className="mt-2 font-serif text-xs tracking-[0.3em] text-cream/80 uppercase">
            {wedding.groom.en} &amp; {wedding.bride.en}
          </p>
          <p className="mt-6 text-cream/95">{wedding.dateKm}</p>
          <p className="text-sm text-cream/80">{wedding.venue.km}</p>
          <button
            onClick={open}
            className="mt-10 rounded-full border border-gold/60 bg-gold px-8 py-3 font-semibold text-plum shadow-[0_8px_30px_rgba(216,180,106,.35)] transition hover:brightness-110 active:scale-[.98]"
          >
            បើកលិខិតអញ្ជើញ
          </button>
          <p className="mt-2 font-serif text-xs text-cream/70 italic">Tap to open your invitation</p>
        </div>
      </section>

      {/* 3. Invitation */}
      <div className={opened ? "" : "invisible"} aria-hidden={!opened}>{children}</div>

      {hasMusic && (
        <>
          <audio ref={audio} src="/music.mp3" loop preload="none" />
          {opened && (
            <button
              onClick={() => {
                const a = audio.current;
                if (!a) return;
                if (a.paused) a.play().then(() => setPlaying(true)); else { a.pause(); setPlaying(false); }
              }}
              className="fixed right-4 bottom-24 z-30 grid size-12 place-items-center rounded-full border border-gold/50 bg-plum-deep/90 text-gold shadow-lg backdrop-blur"
              aria-label={playing ? "Pause music" : "Play music"}
            >
              {playing ? <Pause className="size-5" /> : <Music className="size-5" />}
            </button>
          )}
        </>
      )}
    </>
  );
}
