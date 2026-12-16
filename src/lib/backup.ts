import "server-only";
import { createClient } from "@supabase/supabase-js";
import { promises as fs } from "node:fs";
import path from "node:path";
import { readEverything, type Guest, type GuestEvent } from "./guests";
import { isGroup, isSide } from "./sides";
import { readSaved } from "./site-content";

// A backup is one JSON file with every guest (deleted ones too), every reply, and the saved
// invitation content (gift details and picture addresses, not the pictures themselves).

const BUCKET = "guest-backups"; // private, unlike the "invitation" bucket
const LOCAL_DIR = path.join(process.cwd(), ".data", "backups");

function storage() {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY;
  return url && key ? createClient(url, key, { auth: { persistSession: false } }).storage : null;
}

/** Today's date in Cambodia, e.g. 2027-01-08. */
export const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Phnom_Penh" }).format(new Date());

export async function createBackup() {
  const [{ guests, events }, site_content] = await Promise.all([readEverything(), readSaved()]);
  const body = JSON.stringify({ version: 1, created_at: new Date().toISOString(), guests, events, site_content }, null, 1);
  return { body, guests: guests.length, events: events.length };
}

/** Saves today's file, then reads it back to be sure it is complete. One file per day; older days are kept. */
export async function saveDailyBackup() {
  const { body, guests, events } = await createBackup();
  const name = `${today()}.json`;
  const s = storage();
  let stored: string;
  if (s) {
    const { data: bucket } = await s.getBucket(BUCKET);
    if (bucket?.public) throw new Error("The backup bucket is public. Make it private first.");
    if (!bucket) {
      const { error } = await s.createBucket(BUCKET, { public: false });
      if (error) throw new Error(error.message);
    }
    const { error } = await s.from(BUCKET).upload(name, body, { upsert: true, contentType: "application/json", cacheControl: "0" });
    if (error) throw new Error(error.message);
    const { data, error: readError } = await s.from(BUCKET).download(name);
    if (!data) throw new Error(`Could not read the backup back: ${readError?.message}`);
    stored = await data.text();
  } else {
    await fs.mkdir(LOCAL_DIR, { recursive: true });
    await fs.writeFile(path.join(LOCAL_DIR, name), body);
    stored = await fs.readFile(path.join(LOCAL_DIR, name), "utf8");
  }
  if (stored !== body) throw new Error("The saved backup does not match the data.");
  return { name, guests, events };
}

/** Date of the newest daily backup (late = older than two days), or null when there is none or it cannot be checked. */
export async function latestDailyBackup(): Promise<{ date: string; late: boolean } | null> {
  try {
    const s = storage();
    const names = s
      ? (await s.from(BUCKET).list("", { limit: 1, sortBy: { column: "name", order: "desc" } })).data?.map((f) => f.name)
      : (await fs.readdir(LOCAL_DIR)).sort().reverse();
    const date = names?.[0]?.replace(".json", "");
    return date ? { date, late: Date.parse(today()) - Date.parse(date) > 2 * 86_400_000 } : null;
  } catch {
    return null;
  }
}

const isText = (v: unknown): v is string => typeof v === "string";
const isDate = (v: unknown): v is string => isText(v) && !Number.isNaN(Date.parse(v));

/** Checks an uploaded backup and keeps only the known columns. Null when anything in it is not valid. */
export function parseBackup(text: string): { guests: Guest[]; events: GuestEvent[] } | null {
  try {
    const raw = JSON.parse(text);
    if (raw?.version !== 1 || !Array.isArray(raw.guests) || !Array.isArray(raw.events)) return null;
    const guests = (raw.guests as Guest[]).map((g) => {
      if (![g.id, g.slug, g.display_name].every(isText) || !isSide(g.side) || !isGroup(g.guest_group)) throw new Error("guest");
      if (!["A", "B", "C"].includes(g.invite_style) || !Number.isInteger(g.party_max) || !isDate(g.created_at)) throw new Error("guest");
      const { id, slug, display_name, side, guest_group, invite_style, party_max, created_at } = g;
      const row = { id, slug, display_name, side, guest_group, invite_style, party_max, created_at };
      return isDate(g.deleted_at) ? { ...row, deleted_at: g.deleted_at } : row;
    });
    const events = (raw.events as GuestEvent[]).map((e) => {
      if (![e.id, e.guest_id].every(isText) || !isDate(e.created_at)) throw new Error("event");
      if (!["viewed", "rsvp_yes", "rsvp_no", "gift_reported"].includes(e.type)) throw new Error("event");
      const { id, guest_id, type, created_at } = e;
      return { id, guest_id, type, created_at, party_size: e.party_size ?? null, message: e.message ?? null };
    });
    return { guests, events };
  } catch {
    return null;
  }
}
