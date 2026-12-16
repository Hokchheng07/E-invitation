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
function suffix() {
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
  return Array.from(randomBytes(4), (b) => alphabet[b % alphabet.length]).join("");
}

// ---------- queries ----------

export async function getGuestBySlug(slug: string): Promise<Guest | null> {
  const client = db();
  if (client) {
    const { data } = await client.from("guests").select("*").eq("slug", slug).maybeSingle();
    return (data as Guest) ?? null;
  }
  const local = await readLocal();
  return local.guests.find((g) => g.slug === slug) ?? null;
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

export async function deleteGuest(id: string) {
  const client = db();
  if (client) {
    await client.from("guests").delete().eq("id", id);
    return;
  }
  const local = await readLocal();
  local.guests = local.guests.filter((g) => g.id !== id);
  local.events = local.events.filter((e) => e.guest_id !== id);
  await writeLocal(local);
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

export async function listGuestsWithStatus(): Promise<GuestWithStatus[]> {
  let guests: Guest[];
  let events: GuestEvent[];
  const client = db();
  if (client) {
    const [g, e] = await Promise.all([
      client.from("guests").select("*").order("created_at", { ascending: false }),
      client.from("guest_events").select("*").order("created_at", { ascending: true }),
    ]);
    guests = (g.data as Guest[]) ?? [];
    events = (e.data as GuestEvent[]) ?? [];
  } else {
    const local = await readLocal();
    guests = local.guests;
    events = [...local.events].sort((a, b) => a.created_at.localeCompare(b.created_at));
  }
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
