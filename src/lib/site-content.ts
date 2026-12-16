import "server-only";
import { cache } from "react";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { galleryPhotos, hasGiftQr, photoSize, type Photo } from "./assets";
import { wedding } from "./wedding";

// Content the couple can change from the dashboard: the two portraits, the gallery and the gift details.
// It is stored as one JSON file next to the uploaded pictures, in the public Supabase Storage bucket
// "invitation" (Vercel cannot save files). Anything not changed yet falls back to the files in public/.
//
// Without Supabase keys, or with CONTENT_STORE=local, it uses .data/site-content.json and public/uploads
// instead, so local testing never touches the live invitation.

export type Gift = { bank: string; holder: string; account: string; qr: Photo | null };
export type SiteContent = { groomPhoto: Photo; bridePhoto: Photo; gallery: Photo[]; gift: Gift };

// Only what the couple changed is saved; the rest comes from the defaults below.
type Saved = { groomPhoto?: Photo; bridePhoto?: Photo; gallery?: Photo[]; gift?: Partial<Gift> };

const BUCKET = "invitation";
const CONTENT_FILE = "site-content.json";
const LOCAL_FILE = path.join(process.cwd(), ".data", CONTENT_FILE);
const LOCAL_UPLOADS = path.join(process.cwd(), "public", "uploads");

let client: SupabaseClient | null | undefined;
function storage() {
  if (client !== undefined) return client;
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY;
  client = url && key && process.env.CONTENT_STORE !== "local" ? createClient(url, key, { auth: { persistSession: false } }) : null;
  return client;
}

// Throws when the saved content exists but cannot be read. Treating that as "nothing saved" would
// show the old bank details, or overwrite the couple's changes on the next edit.
export async function readSaved(): Promise<Saved> {
  const s = storage();
  if (s) {
    const { data, error } = await s.storage.from(BUCKET).download(CONTENT_FILE);
    if (data) return JSON.parse(await data.text()) as Saved;
    const list = await s.storage.from(BUCKET).list("", { search: CONTENT_FILE });
    const missing = list.data ? !list.data.some((f) => f.name === CONTENT_FILE) : /not found/i.test(list.error?.message ?? "");
    if (missing) return {};
    throw new Error(`Could not read the saved invitation content: ${error?.message}`);
  }
  try {
    return JSON.parse(await fs.readFile(LOCAL_FILE, "utf8")) as Saved;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return {};
    throw e;
  }
}

async function writeSaved(saved: Saved) {
  const body = JSON.stringify(saved, null, 2);
  const s = storage();
  if (s) {
    await ensureBucket(s);
    const { error } = await s.storage.from(BUCKET).upload(CONTENT_FILE, body, { upsert: true, contentType: "application/json", cacheControl: "0" });
    if (error) throw new Error(error.message);
    return;
  }
  await fs.mkdir(path.dirname(LOCAL_FILE), { recursive: true });
  await fs.writeFile(LOCAL_FILE, body);
}

let bucketReady = false;
async function ensureBucket(s: SupabaseClient) {
  if (bucketReady) return;
  const { data } = await s.storage.getBucket(BUCKET);
  if (!data) {
    const { error } = await s.storage.createBucket(BUCKET, { public: true });
    if (error && !/already exists/i.test(error.message)) throw new Error(error.message);
  }
  bucketReady = true;
}

async function defaults(): Promise<SiteContent> {
  const [groomPhoto, bridePhoto, gallery] = await Promise.all([
    photoSize(wedding.groom.photo),
    photoSize(wedding.bride.photo),
    galleryPhotos([wedding.coverPhoto, wedding.groom.photo, wedding.bride.photo]),
  ]);
  return {
    groomPhoto,
    bridePhoto,
    gallery,
    gift: {
      bank: wedding.gift.bank,
      holder: wedding.gift.holder,
      account: wedding.gift.account,
      qr: hasGiftQr() ? await photoSize("/gift-qr.png") : null,
    },
  };
}

function merge(base: SiteContent, saved: Saved): SiteContent {
  return {
    groomPhoto: saved.groomPhoto ?? base.groomPhoto,
    bridePhoto: saved.bridePhoto ?? base.bridePhoto,
    gallery: saved.gallery ?? base.gallery,
    gift: { ...base.gift, ...saved.gift },
  };
}

// For the dashboard editor: fails rather than showing content that may be out of date.
export async function getSiteContent(): Promise<SiteContent> {
  const [base, saved] = await Promise.all([defaults(), readSaved()]);
  return merge(base, saved);
}

// For guests: one read per request. If storage does not answer, the invitation still opens with the last
// content seen, or with the built-in photos and no gift details (never a possibly wrong bank account).
let lastGood: Saved | undefined;
export const getPublicContent = cache(async (): Promise<Omit<SiteContent, "gift"> & { gift: Gift | null }> => {
  const base = await defaults();
  try {
    lastGood = await readSaved();
  } catch (e) {
    console.error(e);
    if (!lastGood) return { ...base, gift: null };
  }
  return merge(base, lastGood);
});

export async function updateSiteContent(change: (current: SiteContent) => Saved) {
  const [base, saved] = await Promise.all([defaults(), readSaved()]);
  await writeSaved({ ...saved, ...change(merge(base, saved)) });
}

// Saves an uploaded picture. Photos become JPEG at most 2000 px; the QR stays PNG so it scans sharply.
export async function saveImage(file: File, kind: "photo" | "qr"): Promise<Photo> {
  if (!file.type.startsWith("image/")) throw new Error("Please choose a picture file.");
  const sharp = (await import("sharp")).default;
  const input = Buffer.from(await file.arrayBuffer());
  const pipeline = sharp(input).rotate().resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true });
  const { data, info } = await (kind === "qr" ? pipeline.png() : pipeline.jpeg({ quality: 88, mozjpeg: true })).toBuffer({ resolveWithObject: true });
  const ext = kind === "qr" ? "png" : "jpg";
  const name = `${kind}/${randomUUID()}.${ext}`;
  const size = { width: info.width, height: info.height };

  const s = storage();
  if (s) {
    await ensureBucket(s);
    const { error } = await s.storage.from(BUCKET).upload(name, data, { contentType: `image/${kind === "qr" ? "png" : "jpeg"}`, cacheControl: "31536000" });
    if (error) throw new Error(error.message);
    return { src: s.storage.from(BUCKET).getPublicUrl(name).data.publicUrl, ...size };
  }
  const file_ = path.join(LOCAL_UPLOADS, name);
  await fs.mkdir(path.dirname(file_), { recursive: true });
  await fs.writeFile(file_, data);
  return { src: `/uploads/${name}`, ...size };
}

// Deletes a picture this dashboard uploaded earlier. Pictures that ship with the site are left alone.
export async function removeImage(src: string) {
  const s = storage();
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  if (s && src.includes(marker)) {
    await s.storage.from(BUCKET).remove([src.split(marker)[1]]);
  } else if (src.startsWith("/uploads/")) {
    await fs.rm(path.join(process.cwd(), "public", src), { force: true });
  }
}
