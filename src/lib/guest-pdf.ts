import "server-only";
import { deflateSync } from "node:zlib";
import type { GuestWithStatus } from "./guests";
import { shapeGlyphs } from "./shaped-text";
import { groupLabels, sideLabels } from "./sides";
import { wedding } from "./wedding";

// The guest list as an A4 landscape PDF for reading and printing. Text is drawn as HarfBuzz outlines,
// because common PDF libraries break Khmer subscripts and vowel order. Each glyph is stored once.

const KHMER = "NotoSerifKhmer.ttf";
const LATIN = "Lora.ttf";
const W = 842, H = 595, M = 36; // page size and margin, in points
const PLUM = "0.188 0.11 0.196", GREY = "0.45 0.4 0.46", GOLD = "0.6 0.45 0.15";

type Run = { font: string; glyphs: { key: string; x: number; y: number }[]; width: number };
type Line = { runs: Run[]; width: number };
type Cell = string;

// hb gives an SVG path (M L Q C Z, font units). PDF has no quadratic curves, so Q becomes a cubic.
function pdfPath(svg: string) {
  const out: string[] = [];
  let x = 0, y = 0;
  for (const [, op, args] of svg.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
    const n = (args.match(/-?[\d.]+(?:e-?\d+)?/g) ?? []).map(Number);
    if (op === "M") out.push(`${n[0]} ${n[1]} m`);
    else if (op === "L") out.push(`${n[0]} ${n[1]} l`);
    else if (op === "C") out.push(`${n.join(" ")} c`);
    else if (op === "Q") {
      const third = (a: number, b: number) => +(a + (2 / 3) * (b - a)).toFixed(2);
      out.push(`${third(x, n[0])} ${third(y, n[1])} ${third(n[2], n[0])} ${third(n[3], n[1])} ${n[2]} ${n[3]} c`);
    } else out.push("h");
    if (n.length) [x, y] = n.slice(-2);
  }
  return out.length ? `${out.join("\n")}\nf` : "";
}

export async function guestListPdf(guests: GuestWithStatus[], date: string): Promise<Buffer> {
  const glyphPaths = new Map<string, { body: string; upem: number }>();

  async function layout(text: string): Promise<Line> {
    // The fonts have no emoji or other scripts: leave those out instead of printing empty boxes.
    const clean = text.replace(/\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}️‍]/gu, "").replace(/\s+/g, " ");
    const runs: Run[] = [];
    for (const part of clean.match(/[ក-៿᧠-᧿​‌]+|[^ក-៿᧠-᧿​‌]+/g) ?? []) {
      const font = /[ក-៿᧠-᧿]/.test(part) ? KHMER : LATIN;
      const { glyphs, width, upem } = await shapeGlyphs(part, font);
      runs.push({
        font,
        width,
        glyphs: glyphs.filter((g) => g.id !== 0 && g.path).map((g) => {
          const key = `${font === KHMER ? "K" : "L"}${g.id}`;
          if (!glyphPaths.has(key)) glyphPaths.set(key, { body: pdfPath(g.path), upem });
          return { key, x: g.x, y: g.y };
        }),
      });
    }
    return { runs, width: runs.reduce((n, r) => n + r.width, 0) };
  }

  // Khmer has no spaces between words, so line breaks come from the word segmenter.
  const words = new Intl.Segmenter("km", { granularity: "word" });
  const letters = new Intl.Segmenter("km", { granularity: "grapheme" });
  async function wrap(text: string, size: number, width: number): Promise<Line[]> {
    const fits = async (t: string) => (await layout(t)).width * size <= width;
    const lines: string[] = [];
    let line = "";
    for (const { segment } of words.segment(text.trim())) {
      if (await fits(line + segment.trimEnd())) { line += segment; continue; }
      if (line.trim()) lines.push(line.trim());
      line = segment.trimStart();
      if (await fits(line)) continue;
      // One very long word: break it between letters.
      let piece = "";
      for (const { segment: ch } of letters.segment(line)) {
        if (piece && !(await fits(piece + ch))) { lines.push(piece); piece = ""; }
        piece += ch;
      }
      line = piece;
    }
    if (line.trim()) lines.push(line.trim());
    return Promise.all(lines.map(layout));
  }

  const pages: string[][] = [];
  let page: string[] = [];
  let y = 0;
  const draw = (line: Line, x: number, base: number, size: number, color: string) => {
    page.push(`${color} rg`);
    let pen = x;
    for (const run of line.runs) {
      for (const g of run.glyphs) {
        const s = size / glyphPaths.get(g.key)!.upem;
        page.push(`q ${s.toFixed(6)} 0 0 ${s.toFixed(6)} ${(pen + g.x * size).toFixed(2)} ${(base + g.y * size).toFixed(2)} cm /${g.key} Do Q`);
      }
      pen += run.width * size;
    }
  };
  const rule = (at: number, color: string, weight = 0.5) => page.push(`${color} RG ${weight} w ${M} ${at.toFixed(2)} m ${W - M} ${at.toFixed(2)} l S`);

  const columns: [title: string, width: number, value: (g: GuestWithStatus, i: number) => Cell][] = [
    ["No.", 30, (_, i) => String(i + 1)],
    ["Name", 180, (g) => g.display_name],
    ["Side", 78, (g) => sideLabels[g.side]],
    ["Group", 62, (g) => groupLabels[g.guest_group]],
    ["Reply", 92, (g) => (g.rsvp === "yes" ? "Coming" : g.rsvp === "no" ? "Not coming" : g.viewed ? "Opened, no reply" : "Not opened")],
    ["People", 44, (g) => (g.rsvp === "yes" ? String(g.party_size ?? 1) : "")],
    ["Gift", 36, (g) => (g.gift ? "Sent" : "")],
    ["Message", 248, (g) => g.last_message ?? ""],
  ];
  const SIZE = 9, LEADING = 16;

  const tableHead = async () => {
    let x = M;
    for (const [title, width] of columns) { draw(await layout(title), x, y, SIZE, GOLD); x += width; }
    rule(y - 7, GOLD, 0.8);
    y -= 22;
  };
  // The white background is painted: without it some viewers show the page as black.
  const newPage = async () => { page = [`1 1 1 rg 0 0 ${W} ${H} re f`]; pages.push(page); y = H - M - 12; };

  await newPage();
  draw(await layout(`${wedding.groom.km} & ${wedding.bride.km}`), M, y - 4, 17, PLUM);
  y -= 26;
  draw(await layout(`Guest list · Wedding ${wedding.dateEn} · Saved ${date}`), M, y, 10, GREY);
  y -= 18;
  const coming = guests.filter((g) => g.rsvp === "yes");
  const people = coming.reduce((n, g) => n + (g.party_size ?? 1), 0);
  const no = guests.filter((g) => g.rsvp === "no").length;
  draw(await layout(`Invited ${guests.length}   ·   Coming ${coming.length} (${people} people)   ·   Not coming ${no}   ·   No reply ${guests.length - coming.length - no}`), M, y, 10, PLUM);
  y -= 28;
  await tableHead();

  for (const [i, g] of guests.entries()) {
    const cells = await Promise.all(columns.map(([, width, value]) => wrap(value(g, i), SIZE, width - 8)));
    const height = Math.max(1, ...cells.map((c) => c.length)) * LEADING;
    if (y - height < M + 8) { await newPage(); await tableHead(); }
    let x = M;
    cells.forEach((lines, c) => {
      lines.forEach((line, n) => draw(line, x, y - n * LEADING, SIZE, PLUM));
      x += columns[c][1];
    });
    y -= height;
    rule(y + 8, "0.88 0.85 0.88");
    y -= 4;
  }
  for (const [i, p] of pages.entries()) {
    page = p;
    const line = await layout(`Page ${i + 1} of ${pages.length}`);
    draw(line, W - M - line.width * 8, 20, 8, GREY);
  }

  // Write the file: catalog, page tree, glyph list, then one object per glyph and two per page.
  const objects: Buffer[] = [];
  const add = (dict: string, stream?: string) => {
    const data = stream === undefined ? undefined : deflateSync(Buffer.from(stream, "latin1"));
    objects.push(data
      ? Buffer.concat([Buffer.from(`<< ${dict} /Filter /FlateDecode /Length ${data.length} >>\nstream\n`), data, Buffer.from("\nendstream")])
      : Buffer.from(`<< ${dict} >>`));
    return objects.length;
  };
  const keys = [...glyphPaths.keys()];
  const firstPage = 4 + keys.length;
  add("/Type /Catalog /Pages 2 0 R");
  add(`/Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${firstPage + i * 2} 0 R`).join(" ")}]`);
  add(`/XObject << ${keys.map((k, i) => `/${k} ${4 + i} 0 R`).join(" ")} >>`);
  for (const k of keys) {
    const { body, upem } = glyphPaths.get(k)!;
    add(`/Type /XObject /Subtype /Form /BBox [${-3 * upem} ${-3 * upem} ${4 * upem} ${4 * upem}]`, body);
  }
  pages.forEach((p, i) => {
    add(`/Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources 3 0 R /Contents ${firstPage + i * 2 + 1} 0 R`);
    add("", p.join("\n"));
  });

  const chunks: Buffer[] = [Buffer.from("%PDF-1.4\n%\xe2\xe3\xcf\xd3\n", "latin1")];
  let at = chunks[0].length;
  const offsets = objects.map((o, i) => {
    const start = at;
    const whole = Buffer.concat([Buffer.from(`${i + 1} 0 obj\n`), o, Buffer.from("\nendobj\n")]);
    chunks.push(whole);
    at += whole.length;
    return start;
  });
  chunks.push(Buffer.from(
    `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}` +
    `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${at}\n%%EOF\n`,
  ));
  return Buffer.concat(chunks);
}
