"use client";

import { useEffect, useRef, useState } from "react";

const KHMER_DIGITS = "០១២៣៤៥៦៧៨៩";
const khmer = (n: number, pad = 2) => String(n).padStart(pad, "0").replace(/\d/g, (d) => KHMER_DIGITS[Number(d)]);

type Left = { days: number; hours: number; minutes: number; seconds: number };
function timeLeft(target: number): Left | null {
  const ms = target - Date.now();
  if (ms <= 0) return null;
  const s = Math.floor(ms / 1000);
  return { days: Math.floor(s / 86400), hours: Math.floor(s / 3600) % 24, minutes: Math.floor(s / 60) % 60, seconds: s % 60 };
}

const UNITS = [
  { key: "days", km: "ថ្ងៃ", en: "Days" },
  { key: "hours", km: "ម៉ោង", en: "Hours" },
  { key: "minutes", km: "នាទី", en: "Minutes" },
  { key: "seconds", km: "វិនាទី", en: "Seconds" },
] as const;

// Countdown to the wedding in Khmer numerals. Each digit rolls up when it changes,
// the tiles rise in one after another when the section scrolls into view,
// and on the day itself it turns into a greeting.
export function Countdown({ dateISO }: { dateISO: string }) {
  const target = new Date(dateISO).getTime();
  // Rendered on the server as dashes; the real numbers fill in after the page loads,
  // so the server and the phone never disagree about the time.
  const [left, setLeft] = useState<Left | null | undefined>(undefined);
  const [seen, setSeen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tick = () => setLeft(timeLeft(target));
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [target]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setSeen(true);
        io.disconnect();
      }
    }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (left === null) {
    return (
      <div className="card mt-8 animate-fade-up p-6 text-center">
        <p className="gold-text font-display text-2xl leading-[1.8]">ថ្ងៃនេះជាថ្ងៃមង្គល</p>
        <p className="font-serif text-sm italic text-muted">Today is the day. Thank you for celebrating with us.</p>
      </div>
    );
  }

  return (
    <div ref={box} className="mt-8" role="timer" aria-label="Time until the wedding">
      <p className="text-sm text-gold-soft">រាប់ថយក្រោយដល់ថ្ងៃមង្គល</p>
      <p className="font-serif text-xs italic text-muted">Counting down to our day</p>
      <div className="mt-4 grid grid-cols-4 gap-2.5">
        {UNITS.map((u, i) => {
          const value = left ? khmer(left[u.key]) : "--";
          return (
            <div
              key={u.key}
              style={{ transitionDelay: `${i * 110}ms` }}
              className={`card relative overflow-hidden px-1 pt-3 pb-2.5 transition duration-700 ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:transition-none ${seen ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"} motion-reduce:translate-y-0 motion-reduce:opacity-100`}
            >
              {/* Soft gold sheen sweeping across the tile every few seconds. */}
              <span aria-hidden className="sheen pointer-events-none absolute inset-0" style={{ animationDelay: `${i * 0.35}s` }} />
              <p className="flex justify-center font-display text-[1.6rem] leading-[1.5] text-cream tabular-nums">
                {value.split("").map((d, j) => (
                  <span key={`${j}-${d}`} className="digit-roll inline-block">{d}</span>
                ))}
              </p>
              <p className="text-[13px] text-gold">{u.km}</p>
              <p className="font-serif text-[10px] tracking-[0.15em] text-muted uppercase">{u.en}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
