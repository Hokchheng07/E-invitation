import "server-only";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

const pub = (...p: string[]) => path.join(process.cwd(), "public", ...p);

export function hasMusic() {
  return existsSync(pub("music.mp3"));
}
export function hasGiftQr() {
  return existsSync(pub("gift-qr.png"));
}
export type Photo = { src: string; width: number; height: number };

// Width and height let the gallery keep each photo's own shape without layout shift.
const sizeCache = new Map<string, Photo>();
export async function photoSize(src: string): Promise<Photo> {
  const hit = sizeCache.get(src);
  if (hit) return hit;
  const sharp = (await import("sharp")).default;
  const { width = 3, height = 4, orientation } = await sharp(pub(...src.split("/").filter(Boolean))).metadata();
  // EXIF orientations 5 to 8 are rotated a quarter turn, so width and height swap.
  const turned = (orientation ?? 1) >= 5;
  const photo = { src, width: turned ? height : width, height: turned ? width : height };
  sizeCache.set(src, photo);
  return photo;
}

// Any photos dropped in public/photos/gallery appear in the gallery, sorted by name.
// With none there, the given fallback photos are shown instead.
export async function galleryPhotos(fallback: string[]): Promise<Photo[]> {
  let files: string[] = [];
  try {
    files = readdirSync(pub("photos", "gallery"))
      .filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(f))
      .sort()
      .map((f) => `/photos/gallery/${f}`);
  } catch {}
  return Promise.all((files.length ? files : fallback).map(photoSize));
}
