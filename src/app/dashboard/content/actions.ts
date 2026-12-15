"use server";

import { revalidatePath } from "next/cache";
import { requireCouple } from "@/lib/auth";
import { removeImage, saveImage, updateSiteContent } from "@/lib/site-content";

export type ContentState = { ok: boolean; error?: string; at?: number };

function pickFile(form: FormData, name: string): File | null {
  const f = form.get(name);
  return f instanceof File && f.size > 0 ? f : null;
}

// Every change shows up on all invitation pages at once.
function done(): ContentState {
  revalidatePath("/", "layout");
  return { ok: true, at: Date.now() };
}

async function attempt(run: () => Promise<void>): Promise<ContentState> {
  await requireCouple();
  try {
    await run();
    return done();
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Something went wrong. Please try again." };
  }
}

export async function setPortrait(who: "groom" | "bride", form: FormData): Promise<ContentState> {
  return attempt(async () => {
    const file = pickFile(form, "photo");
    if (!file) throw new Error("Please choose a photo.");
    const photo = await saveImage(file, "photo");
    let old = "";
    await updateSiteContent((c) => {
      old = (who === "groom" ? c.groomPhoto : c.bridePhoto).src;
      return who === "groom" ? { groomPhoto: photo } : { bridePhoto: photo };
    });
    await removeImage(old);
  });
}

export async function addGalleryPhoto(form: FormData): Promise<ContentState> {
  return attempt(async () => {
    const file = pickFile(form, "photo");
    if (!file) throw new Error("Please choose a photo.");
    const photo = await saveImage(file, "photo");
    await updateSiteContent((c) => ({ gallery: [...c.gallery, photo] }));
  });
}

export async function removeGalleryPhoto(src: string): Promise<ContentState> {
  return attempt(async () => {
    await updateSiteContent((c) => ({ gallery: c.gallery.filter((p) => p.src !== src) }));
    await removeImage(src);
  });
}

export async function moveGalleryPhoto(src: string, step: -1 | 1): Promise<ContentState> {
  return attempt(async () => {
    await updateSiteContent((c) => {
      const list = [...c.gallery];
      const i = list.findIndex((p) => p.src === src);
      const j = i + step;
      if (i < 0 || j < 0 || j >= list.length) return {};
      [list[i], list[j]] = [list[j], list[i]];
      return { gallery: list };
    });
  });
}

export async function saveGift(_prev: ContentState, form: FormData): Promise<ContentState> {
  return attempt(async () => {
    const text = (name: string) => String(form.get(name) ?? "").trim().slice(0, 80);
    const [bank, holder, account] = [text("bank"), text("holder"), text("account")];
    if (!bank || !holder || !account) throw new Error("Please fill in the bank, the name and the account number.");
    const file = pickFile(form, "qr");
    const qr = file ? await saveImage(file, "qr") : undefined;
    let old = "";
    await updateSiteContent((c) => {
      if (qr && c.gift.qr) old = c.gift.qr.src;
      return { gift: { bank, holder, account, ...(qr ? { qr } : { qr: c.gift.qr }) } };
    });
    if (old) await removeImage(old);
  });
}
