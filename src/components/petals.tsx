// Fixed sakura layer shown on every screen. Positions are deterministic so the
// server and browser render the same HTML; all motion is CSS.
const shapes = [
  "M12 2 C17 6 19 12 12 22 C5 12 7 6 12 2 Z",
  "M12 3 C18 5 20 13 13 21 C11 18 9 18 7 20 C3 12 6 5 12 3 Z",
  "M12 2 C16 7 20 9 18 15 C16 20 12 21 12 21 C12 21 8 20 6 15 C4 9 8 7 12 2 Z",
];
const tints = ["#f4b6c8", "#f7c9d6", "#eaa3b9"];

function rand(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export function Petals({ count = 18 }: { count?: number }) {
  const petals = Array.from({ length: count }, (_, i) => {
    const r = (k: number) => rand(i * 7 + k);
    return {
      left: `${(r(1) * 100).toFixed(2)}%`,
      size: 10 + Math.round(r(2) * 12),
      dur: `${(11 + r(3) * 10).toFixed(2)}s`,
      delay: `${(-r(4) * 20).toFixed(2)}s`,
      drift: `${Math.round((r(5) - 0.5) * 220)}px`,
      spin: `${Math.round(240 + r(6) * 360)}deg`,
      op: (0.55 + r(7) * 0.35).toFixed(2),
      shape: shapes[i % shapes.length],
      tint: tints[i % tints.length],
      mobileHidden: i >= 14,
    };
  });
  return (
    <div className="petal-layer" aria-hidden="true">
      {petals.map((p, i) => (
        <span
          key={i}
          className={`petal ${p.mobileHidden ? "hidden sm:block" : ""}`}
          style={{ left: p.left, ["--dur" as string]: p.dur, ["--delay" as string]: p.delay, ["--drift" as string]: p.drift, ["--spin" as string]: p.spin, ["--op" as string]: p.op }}
        >
          <svg viewBox="0 0 24 24" width={p.size} height={p.size}>
            <path d={p.shape} fill={p.tint} />
            <path d="M12 5 C12 10 12 14 12 19" stroke="#c97f98" strokeWidth="0.6" strokeOpacity="0.5" fill="none" />
          </svg>
        </span>
      ))}
    </div>
  );
}
