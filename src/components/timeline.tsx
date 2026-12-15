"use client";

import { useEffect, useRef, useState } from "react";

type Step = { time: string; km: string; en: string };

const KHMER_DIGITS = "០១២៣៤៥៦៧៨៩";

// "5:00 AM" -> ["៥:០០", "ព្រឹក"], "12:00 PM" -> ["១២:០០", "ថ្ងៃត្រង់"], "5:00 PM" -> ["៥:០០", "ល្ងាច"], as on the printed card.
function khmerTime(time: string): [string, string] {
  const [clock, period] = time.split(" ");
  const digits = clock.replace(/\d/g, (d) => KHMER_DIGITS[Number(d)]);
  const label = period === "AM" ? "ព្រឹក" : clock.startsWith("12") ? "ថ្ងៃត្រង់" : "ល្ងាច";
  return [digits, label];
}

// Schedule as a timeline that fills with gold as the guest scrolls.
// The rail grows towards the middle of the screen, each dot lights up as the line reaches it,
// and the step nearest the middle is highlighted. With reduced motion, cards appear without moving.
export function Timeline({ steps }: { steps: Step[] }) {
  const list = useRef<HTMLOListElement>(null);
  const dots = useRef<(HTMLSpanElement | null)[]>([]);
  const [progress, setProgress] = useState(0);
  const [reached, setReached] = useState(-1);
  const [shown, setShown] = useState<Set<number>>(() => new Set());

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const box = el.getBoundingClientRect();
      const mark = window.innerHeight * 0.55;
      setProgress(Math.min(1, Math.max(0, (mark - box.top) / box.height)));
      let last = -1;
      dots.current.forEach((d, i) => {
        if (d && d.getBoundingClientRect().top + 6 <= mark) last = i;
      });
      setReached(last);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    // Cards rise in once as they enter the screen.
    const io = new IntersectionObserver(
      (entries) => {
        const add = entries.filter((e) => e.isIntersecting).map((e) => Number((e.target as HTMLElement).dataset.i));
        if (add.length) setShown((s) => new Set([...s, ...add]));
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    el.querySelectorAll("[data-i]").forEach((n) => io.observe(n));

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
      io.disconnect();
    };
  }, [steps]);

  return (
    <ol ref={list} className="relative">
      {/* Rail: faint track plus the gold fill that follows the scroll. */}
      <span aria-hidden className="absolute top-2 bottom-2 left-[5.125rem] w-px bg-gold/20" />
      <span
        aria-hidden
        className="absolute top-2 bottom-2 left-[5.125rem] w-px origin-top bg-gradient-to-b from-gold-soft via-gold to-gold shadow-[0_0_8px_rgba(216,180,106,.6)]"
        style={{ transform: `scaleY(${progress})` }}
      />
      {steps.map((s, i) => {
        const [clock, period] = khmerTime(s.time);
        const lit = i <= reached;
        const current = i === reached;
        return (
          <li
            key={s.time}
            data-i={i}
            className={`relative grid grid-cols-[4rem_1.5rem_1fr] items-start gap-x-1.5 pb-5 transition duration-700 ease-[cubic-bezier(.2,.7,.2,1)] last:pb-0 ${shown.has(i) ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"} motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none`}
          >
            <p className={`pt-3.5 text-right font-serif leading-none transition-colors duration-500 ${lit ? "text-gold" : "text-muted"}`}>
              <span className="text-lg tabular-nums">{clock}</span>
              <span className="mt-1.5 block text-xs">{period}</span>
            </p>
            <span className="relative flex justify-center pt-4">
              <span
                ref={(n) => {
                  dots.current[i] = n;
                }}
                className={`size-3 rotate-45 border transition duration-500 ${lit ? "border-gold bg-gold shadow-[0_0_12px_rgba(216,180,106,.8)]" : "border-gold/50 bg-plum"} ${current ? "scale-125" : ""}`}
              />
            </span>
            <div className={`card p-4 transition duration-500 ${current ? "border-gold/60! bg-plum-raised! shadow-[0_0_24px_rgba(216,180,106,.15)]" : ""}`}>
              <p className={`leading-relaxed transition-colors duration-500 ${lit ? "text-cream" : "text-cream/75"}`}>{s.km}</p>
              <p className="font-serif text-sm italic text-muted">{s.en}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
