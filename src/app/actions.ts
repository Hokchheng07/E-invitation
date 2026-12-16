"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { addEvent, createGuest, deleteGuest, getGuestBySlug, type Guest } from "@/lib/guests";
import { endSession, isSignedIn, passcodeMatches, startSession } from "@/lib/auth";
import { isGroup, isSide } from "@/lib/sides";
import type { InviteStyle } from "@/lib/wedding";

// ---------- guest-facing ----------

export async function markViewed(slug: string) {
  const guest = await getGuestBySlug(slug);
  if (guest) await addEvent(guest.id, "viewed");
}

export type RsvpState = { ok: boolean; attending?: boolean; error?: string };

export async function submitRsvp(slug: string, _prev: RsvpState, form: FormData): Promise<RsvpState> {
  const guest = await getGuestBySlug(slug);
  if (!guest) return { ok: false, error: "This invitation link is not valid." };
  const attending = form.get("attending") === "yes";
  const party = Math.min(Math.max(Number(form.get("party") ?? 1) || 1, 1), guest.party_max);
  const message = String(form.get("message") ?? "").trim().slice(0, 500) || null;
  await addEvent(guest.id, attending ? "rsvp_yes" : "rsvp_no", { party_size: attending ? party : null, message });
  revalidatePath("/dashboard");
  return { ok: true, attending };
}

export async function reportGift(slug: string) {
  const guest = await getGuestBySlug(slug);
  if (guest) await addEvent(guest.id, "gift_reported");
  revalidatePath("/dashboard");
}

// ---------- couple dashboard ----------

export async function login(_prev: { error?: string }, form: FormData): Promise<{ error?: string }> {
  if (!passcodeMatches(String(form.get("passcode") ?? ""))) return { error: "Wrong passcode" };
  await startSession();
  redirect("/dashboard");
}

export async function logout() {
  await endSession();
  redirect("/dashboard/login");
}

export type AddGuestState = { ok: boolean; guest?: Guest; error?: string };

export async function addGuest(_prev: AddGuestState, form: FormData): Promise<AddGuestState> {
  if (!(await isSignedIn())) return { ok: false, error: "Please sign in again." };
  const display_name = String(form.get("display_name") ?? "").trim();
  if (!display_name) return { ok: false, error: "Type the guest's name." };
  if (display_name.length > 60) return { ok: false, error: "Name is too long." };
  const pickedSide = form.get("side");
  const side = isSide(pickedSide) ? pickedSide : "both";
  const guest_group = form.get("guest_group");
  if (!isGroup(guest_group)) return { ok: false, error: "Choose a group for the guest." };
  const invite_style = (["A", "B", "C"].includes(String(form.get("invite_style"))) ? form.get("invite_style") : "A") as InviteStyle;
  const party_max = Math.min(Math.max(Number(form.get("party_max") ?? 2) || 2, 1), 20);
  let guest: Guest;
  try {
    guest = await createGuest({
      display_name,
      link_name: String(form.get("link_name") ?? "").trim() || undefined,
      side,
      guest_group,
      invite_style,
      party_max,
    });
  } catch (e) {
    console.error("addGuest failed:", e);
    return { ok: false, error: "The guest was not saved. Please try again." };
  }
  revalidatePath("/dashboard");
  return { ok: true, guest };
}

export async function removeGuest(id: string) {
  if (!(await isSignedIn())) return;
  await deleteGuest(id);
  revalidatePath("/dashboard");
}
