import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomBytes, randomUUID } from "node:crypto";
import type { InviteStyle } from "./wedding";
import type { Group, Side } from "./sides";

export type Guest = {
  id: string;
  slug: string;
  display_name: string;
  side: Side;
  guest_group: Group;
  invite_style: InviteStyle;
  party_max: number;
  created_at: string;
  /** Set when the couple deletes a guest. The row and its replies stay, so it can be restored. */
  deleted_at?: string | null;
};

export type GuestEventType = "viewed" | "rsvp_yes" | "rsvp_no" | "gift_reported";
export type GuestEvent = {
  id: string;
  guest_id: string;
  type: GuestEventType;
  party_size: number | null;
  message: string | null;
  created_at: string;
};

export type GuestWithStatus = Guest & {
  viewed: boolean;
  rsvp: "yes" | "no" | null;
  party_size: number | null;
  gift: boolean;
  last_message: string | null;
};

// ---------- storage backends ----------

let supabase: SupabaseClient | null | undefined;
function db(): SupabaseClient | null {
  if (supabase !== undefined) return supabase;
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY;
  supabase = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
  return supabase;
}

export const storageMode = () => (db() ? "supabase" : "local-file");

// Local demo store: a JSON file, used only when Supabase env vars are missing.
type LocalData = { guests: Guest[]; events: GuestEvent[] };
const FILE = path.join(process.cwd(), ".data", "guests.json");
async function readLocal(): Promise<LocalData> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as LocalData;
  } catch {
    return { guests: [], events: [] };
  }
}
async function writeLocal(data: LocalData) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(data, null, 2));
}

// ---------- slugs ----------

function slugBase(name: string, linkName?: string) {
  const src = (linkName || name)
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  return src || "guest";
}
// Long enough that nobody can find a guest's link by guessing.
function suffix() {
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
  return Array.from(randomBytes(8), (b) => alphabet[b % alphabet.length]).join("");
}

// ---------- queries ----------

// Supabase returns at most 1000 rows per request, so read page by page until nothing is left.
// Errors are thrown: an empty list must always mean "no guests", never "the database did not answer".
async function readAll<T>(client: SupabaseClient, table: "guests" | "guest_events"): Promise<T[]> {
  const rows: T[] = [];
  for (;;) {
    const { data, error } = await client
      .from(table)
      .select("*")
      .order("created_at", { ascending: true })
      .order("id", { ascending: true })
      .range(rows.length, rows.length + 999);
    if (error) throw new Error(`Could not read ${table}: ${error.message}`);
    if (!data.length) return rows;
    rows.push(...(data as T[]));
  }
}

/** Everything that is stored, deleted guests included, oldest first. */
export async function readEverything(): Promise<LocalData> {
  const client = db();
  if (client) {
    const [guests, events] = await Promise.all([readAll<Guest>(client, "guests"), readAll<GuestEvent>(client, "guest_events")]);
    return { guests, events };
  }
  const local = await readLocal();
  const byDate = (a: { created_at: string }, b: { created_at: string }) => a.created_at.localeCompare(b.created_at);
  return { guests: [...local.guests].sort(byDate), events: [...local.events].sort(byDate) };
}

/** Puts back rows that are missing. Rows that already exist are never changed. */
export async function addMissing(data: LocalData): Promise<{ guests: number; events: number }> {
  const now = await readEverything();
  const haveGuests = new Set(now.guests.map((g) => g.id));
  const haveEvents = new Set(now.events.map((e) => e.id));
  const guests = data.guests.filter((g) => !haveGuests.has(g.id));
  const known = new Set([...haveGuests, ...guests.map((g) => g.id)]);
  const events = data.events.filter((e) => !haveEvents.has(e.id) && known.has(e.guest_id));
  const client = db();
  if (client) {
    // Guests first: every event points at its guest.
    const steps: [string, object[]][] = [["guests", guests], ["guest_events", events]];
    for (const [table, rows] of steps) {
      for (let i = 0; i < rows.length; i += 500) {
        const { error } = await client.from(table).upsert(rows.slice(i, i + 500), { onConflict: "id", ignoreDuplicates: true });
        if (error) throw new Error(error.message);
      }
    }
  } else {
    await writeLocal({ guests: [...now.guests, ...guests], events: [...now.events, ...events] });
  }
  return { guests: guests.length, events: events.length };
}

export async function getGuestBySlug(slug: string): Promise<Guest | null> {
  const client = db();
  if (client) {
    const { data, error } = await client.from("guests").select("*").eq("slug", slug).maybeSingle();
    if (error) throw new Error(`Could not read the guest: ${error.message}`);
    const guest = data as Guest | null;
    return guest && !guest.deleted_at ? guest : null;
  }
  const local = await readLocal();
  return local.guests.find((g) => g.slug === slug && !g.deleted_at) ?? null;
}

export async function createGuest(input: {
  display_name: string;
  link_name?: string;
  side: Side;
  guest_group: Group;
  invite_style: InviteStyle;
  party_max: number;
}): Promise<Guest> {
  const guest: Guest = {
    id: randomUUID(),
    slug: `${slugBase(input.display_name, input.link_name)}-${suffix()}`,
    display_name: input.display_name.trim(),
    side: input.side,
    guest_group: input.guest_group,
    invite_style: input.invite_style,
    party_max: input.party_max,
    created_at: new Date().toISOString(),
  };
  const client = db();
  if (client) {
    const { error } = await client.from("guests").insert(guest);
    if (error) throw new Error(error.message);
    return guest;
  }
  const local = await readLocal();
  local.guests.unshift(guest);
  await writeLocal(local);
  return guest;
}

/** Deleting only hides the guest. Their replies are kept and restoreGuest brings everything back. */
export const deleteGuest = (id: string) => setDeleted(id, new Date().toISOString());
export const restoreGuest = (id: string) => setDeleted(id, null);

async function setDeleted(id: string, deleted_at: string | null) {
  const client = db();
  if (client) {
    const { data, error } = await client.from("guests").update({ deleted_at }).eq("id", id).select("id");
    if (error) throw new Error(error.message);
    if (!data.length) throw new Error("Guest not found");
    return;
  }
  const local = await readLocal();
  const guest = local.guests.find((g) => g.id === id);
  if (!guest) throw new Error("Guest not found");
  guest.deleted_at = deleted_at;
  await writeLocal(local);
}

/** Saves only the first time a guest opens the link, so repeat visits do not fill the database. */
export async function addFirstView(guest_id: string) {
  const client = db();
  if (client) {
    const { data, error } = await client.from("guest_events").select("id").eq("guest_id", guest_id).eq("type", "viewed").limit(1);
    if (error) throw new Error(error.message);
    if (data.length) return;
  } else if ((await readLocal()).events.some((e) => e.guest_id === guest_id && e.type === "viewed")) return;
  await addEvent(guest_id, "viewed");
}

export async function addEvent(
  guest_id: string,
  type: GuestEventType,
  extra: { party_size?: number | null; message?: string | null } = {},
) {
  const event: GuestEvent = {
    id: randomUUID(),
    guest_id,
    type,
    party_size: extra.party_size ?? null,
    message: extra.message ?? null,
    created_at: new Date().toISOString(),
  };
  const client = db();
  if (client) {
    const { error } = await client.from("guest_events").insert(event);
    if (error) throw new Error(error.message);
    return;
  }
  const local = await readLocal();
  local.events.push(event);
  await writeLocal(local);
}

export async function listGuestsWithStatus(): Promise<{ guests: GuestWithStatus[]; deleted: GuestWithStatus[] }> {
  const { guests, events } = await readEverything();
  const all = withStatus(guests, events).reverse(); // newest first
  return { guests: all.filter((g) => !g.deleted_at), deleted: all.filter((g) => g.deleted_at) };
}

function withStatus(guests: Guest[], events: GuestEvent[]): GuestWithStatus[] {
  return guests.map((g) => {
    const mine = events.filter((e) => e.guest_id === g.id);
    const lastRsvp = [...mine].reverse().find((e) => e.type === "rsvp_yes" || e.type === "rsvp_no");
    const lastMsg = [...mine].reverse().find((e) => e.message);
    return {
      ...g,
      viewed: mine.some((e) => e.type === "viewed"),
      rsvp: lastRsvp ? (lastRsvp.type === "rsvp_yes" ? "yes" : "no") : null,
      party_size: lastRsvp?.type === "rsvp_yes" ? lastRsvp.party_size : null,
      gift: mine.some((e) => e.type === "gift_reported"),
      last_message: lastMsg?.message ?? null,
    };
  });
}
