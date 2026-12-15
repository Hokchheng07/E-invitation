// Original SVG ornaments inspired by Khmer Kbach motifs (drawn for this project).

export function Monogram({ text, className = "", animate = false }: { text: string; className?: string; animate?: boolean }) {
  const draw = animate ? "draw-path" : "";
  return (
    <div className={`@container relative ${className}`} role="img" aria-label={text}>
      <svg viewBox="0 0 200 240" className="block h-auto w-full" aria-hidden>
      <defs>
        <linearGradient id="mg-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3dfa8" />
          <stop offset="0.55" stopColor="#d8b46a" />
          <stop offset="1" stopColor="#a87e3a" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#mg-gold)" strokeLinecap="round" strokeLinejoin="round">
        {/* outer flame (Kbach Kranok silhouette) */}
        <path className={draw} strokeWidth="3" d="M100 8 C112 36 150 58 160 96 C170 136 150 176 122 196 C112 204 104 214 100 232 C96 214 88 204 78 196 C50 176 30 136 40 96 C50 58 88 36 100 8 Z" />
        {/* inner arch */}
        <path className={draw} strokeWidth="1.6" d="M100 34 C110 56 138 74 144 102 C150 134 134 164 112 178 C106 182 102 188 100 196 C98 188 94 182 88 178 C66 164 50 134 56 102 C62 74 90 56 100 34 Z" />
        {/* side curls */}
        <path className={draw} strokeWidth="1.8" d="M40 96 C24 92 16 108 26 116 C34 122 42 114 36 108" />
        <path className={draw} strokeWidth="1.8" d="M160 96 C176 92 184 108 174 116 C166 122 158 114 164 108" />
        <path className={draw} strokeWidth="1.6" d="M50 150 C36 156 34 172 46 174 C54 175 56 166 50 163" />
        <path className={draw} strokeWidth="1.6" d="M150 150 C164 156 166 172 154 174 C146 175 144 166 150 163" />
        {/* tip flourishes */}
        <path className={draw} strokeWidth="1.6" d="M100 8 C96 0 92 -2 90 2" />
        <path className={draw} strokeWidth="1.6" d="M100 8 C104 0 108 -2 110 2" />
        <circle cx="100" cy="222" r="2.5" fill="url(#mg-gold)" stroke="none" />
      </g>
      </svg>
      {/* Letters are HTML, not SVG text: iPhone Safari left the gradient-filled SVG text blank. */}
      <span className="gold-text absolute inset-x-0 top-[51.7%] -translate-y-1/2 text-center font-serif text-[17cqw] leading-none font-semibold">
        {text}
      </span>
    </div>
  );
}

export function Corner({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <g fill="none" stroke="#d8b46a" strokeLinecap="round" strokeOpacity="0.85">
        <path strokeWidth="2" d="M6 114 V30 C6 16 16 6 30 6 H114" />
        <path strokeWidth="1.2" d="M14 114 V38 C14 24 24 14 38 14 H114" strokeOpacity="0.5" />
        <path strokeWidth="1.6" d="M30 6 C30 26 46 34 58 26 C66 20 60 10 52 14" />
        <path strokeWidth="1.6" d="M6 30 C26 30 34 46 26 58 C20 66 10 60 14 52" />
        <path strokeWidth="1.4" d="M38 38 C48 30 62 34 64 46 C66 56 54 60 50 52" />
        <circle cx="30" cy="30" r="3" fill="#d8b46a" stroke="none" />
      </g>
    </svg>
  );
}

export function Divider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="gold-rule w-20" />
      <svg viewBox="0 0 24 24" className="size-3.5 text-gold">
        <path fill="currentColor" d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" />
      </svg>
      <span className="gold-rule w-20" />
    </div>
  );
}

export function SectionTitle({ km, en, eyebrow }: { km: string; en: string; eyebrow?: string }) {
  return (
    <div className="mb-8 text-center">
      {eyebrow && <p className="mb-2 font-serif text-[11px] uppercase tracking-[0.35em] text-muted">{eyebrow}</p>}
      <h2 className="gold-text font-display text-2xl leading-relaxed sm:text-3xl">{km}</h2>
      <p className="mt-1 font-serif text-lg italic text-cream/90">{en}</p>
      <Divider className="mt-4" />
    </div>
  );
}

// Couple crest for the cover: gold leaf-and-scroll frame (public/crest.svg).
// The names sit in the clear gap between the inner scrolls (x 100-160, y 120-234 of the drawing).
export function Crest({ className = "", children }: { className?: string; children?: React.ReactNode }) {
  return (
    <div className={`relative ${className}`}>
      {/* Drawn at 260x360, shown 30% wider (338x360) so the names have room between the inner scrolls. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- small static SVG, no optimisation needed */}
      <img src="/crest.svg" alt="" width={338} height={360} className="block aspect-[338/360] h-auto w-full" />
      <div className="absolute inset-x-[27%] top-[33%] bottom-[35%] flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}
