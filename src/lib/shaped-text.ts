import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import * as hb from "harfbuzzjs";

// Shapes text with HarfBuzz (correct Khmer subscripts and vowel order) and
// returns it as SVG outlines, so no font is needed where the SVG is rendered.
const fonts = new Map<string, Promise<hb.Font>>();

function loadFont(file: string) {
  let f = fonts.get(file);
  if (!f) {
    f = readFile(join(process.cwd(), "src/assets/fonts", file)).then((buf) => {
      const blob = new hb.Blob(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer);
      return new hb.Font(new hb.Face(blob));
    });
    fonts.set(file, f);
  }
  return f;
}

export type Glyph = { id: number; x: number; y: number; path: string };

/** Glyph outlines and positions in units of the font size (y up). */
export async function shapeGlyphs(text: string, file: string): Promise<{ glyphs: Glyph[]; width: number; upem: number }> {
  const font = await loadFont(file);
  const upem = font.face.upem;
  const buffer = new hb.Buffer();
  buffer.addText(text);
  buffer.guessSegmentProperties();
  hb.shape(font, buffer);
  const pos = buffer.getGlyphPositions();
  let pen = 0;
  const glyphs = buffer.getGlyphInfos().map((g, i) => {
    const p = pos[i];
    const glyph = { id: g.codepoint, x: (pen + p.xOffset) / upem, y: p.yOffset / upem, path: font.glyphToPath(g.codepoint) };
    pen += p.xAdvance;
    return glyph;
  });
  return { glyphs, width: pen / upem, upem };
}

export type TextOpts = { font: string; size: number; x: number; y: number; fill: string; anchor?: "start" | "middle" | "end"; maxWidth?: number };

export async function shapedText(text: string, o: TextOpts): Promise<string> {
  const font = await loadFont(o.font);
  const upem = font.face.upem;
  const buffer = new hb.Buffer();
  buffer.addText(text);
  buffer.guessSegmentProperties();
  hb.shape(font, buffer);
  const infos = buffer.getGlyphInfos();
  const pos = buffer.getGlyphPositions();
  let size = o.size;
  const total = pos.reduce((n, p) => n + p.xAdvance, 0);
  if (o.maxWidth && (total / upem) * size > o.maxWidth) size = (o.maxWidth * upem) / total;
  const s = size / upem;
  const width = total * s;
  const x = o.anchor === "middle" ? o.x - width / 2 : o.anchor === "end" ? o.x - width : o.x;
  let pen = 0;
  const parts: string[] = [];
  infos.forEach((g, i) => {
    const p = pos[i];
    const d = font.glyphToPath(g.codepoint);
    if (d) {
      const gx = x + (pen + p.xOffset) * s;
      const gy = o.y - p.yOffset * s;
      parts.push(`<path transform="translate(${gx.toFixed(2)} ${gy.toFixed(2)}) scale(${s.toFixed(5)} ${(-s).toFixed(5)})" d="${d}"/>`);
    }
    pen += p.xAdvance;
  });

  return `<g fill="${o.fill}">${parts.join("")}</g>`;
}
