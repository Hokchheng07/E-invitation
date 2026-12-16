"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { addEvent, addFirstView, addMissing, createGuest, deleteGuest, getGuestBySlug, restoreGuest, type Guest } from "@/lib/guests";
import { endSession, isSignedIn, passcodeMatches, startSession } from "@/lib/auth";
import { parseBackup } from "@/lib/backup";
import { isGroup, isSide } from "@/lib/sides";
import type { InviteStyle } from "@/lib/wedding";

// ---------- guest-facing ----------

export async function markViewed(slug: string) {
  const guest = await getGuestBySlug(slug);
  if (guest) await addFirstView(guest.id);
}

export type RsvpState = { ok: boolean; attending?: boolean; error?: string };

export async function submitRsvp(slug: string, _prev: RsvpState, form: FormData): Promise<RsvpState> {
  const answer = form.get("attending");
  if (answer !== "yes" && answer !== "no") return { ok: false, error: "សូមជ្រើសរើសចម្លើយ · Please choose an answer." };
  const attending = answer === "yes";
  // Say "thank you" only after the database has confirmed the reply.
  try {
    const guest = await getGuestBySlug(slug);
    if (!guest) return { ok: false, error: "This invitation link is not valid." };
    const party = Math.min(Math.max(Math.floor(Number(form.get("party"))) || 1, 1), guest.party_max);
    const message = String(form.get("message") ?? "").trim().slice(0, 500) || null;
    await addEvent(guest.id, attending ? "rsvp_yes" : "rsvp_no", { party_size: attending ? party : null, message });
  } catch (e) {
    console.error("submitRsvp failed:", e);
    return { ok: false, error: "មិនទាន់រក្សាទុកទេ សូមព្យាយាមម្តងទៀត · Your reply was not saved yet. Please try again." };
  }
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

async function changeGuest(run: () => Promise<void>): Promise<{ error?: string }> {
  if (!(await isSignedIn())) return { error: "Please sign in again." };
  try {
    await run();
  } catch (e) {
    console.error("changeGuest failed:", e);
    return { error: "That did not work. Nothing was changed. Please try again." };
  }
  revalidatePath("/dashboard");
  return {};
}

export async function removeGuest(id: string) {
  return changeGuest(() => deleteGuest(id));
}

export async function undeleteGuest(id: string) {
  return changeGuest(() => restoreGuest(id));
}

export type RestoreState = { done?: string; error?: string };

// Adds guests and replies that are in the file but missing from the database. Never overwrites.
export async function restoreBackup(_prev: RestoreState, form: FormData): Promise<RestoreState> {
  if (!(await isSignedIn())) return { error: "Please sign in again." };
  const file = form.get("backup");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a backup file." };
  const data = parseBackup(await file.text());
  if (!data) return { error: "This is not a guest backup file." };
  try {
    const added = await addMissing(data);
    revalidatePath("/dashboard");
    return { done: `Put back ${added.guests} guests and ${added.events} replies or visits. Existing guests were not changed.` };
  } catch (e) {
    console.error("restoreBackup failed:", e);
    return { error: "The restore stopped before the end. It is safe to try the same file again." };
  }
}
