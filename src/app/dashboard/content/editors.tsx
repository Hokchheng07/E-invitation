"use client";

import Image from "next/image";
import { useActionState, useRef, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Check, ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import type { Photo } from "@/lib/assets";
import type { Gift } from "@/lib/site-content";
import { addGalleryPhoto, moveGalleryPhoto, removeGalleryPhoto, saveGift, setPortrait, type ContentState } from "./actions";

// Phone photos can be 5-15 MB. Shrink them in the browser before upload so they stay well under
// the 4 MB upload limit. The QR stays PNG so its squares stay sharp.
async function shrink(file: File, kind: "photo" | "qr"): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file);
    const max = kind === "qr" ? 1200 : 2000;
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const type = kind === "qr" ? "image/png" : "image/jpeg";
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, type, 0.9));
    return blob ? new File([blob], `upload.${kind === "qr" ? "png" : "jpg"}`, { type }) : file;
  } catch {
    return file; // Formats the browser cannot draw (e.g. some HEIC) go up as they are; the server converts them.
  }
}

function formWith(file: File, name = "photo") {
  const form = new FormData();
  form.set(name, file);
  return form;
}

const button = "inline-flex items-center justify-center gap-2 rounded-full border border-gold/40 px-4 py-2 text-sm text-gold disabled:opacity-50";
const field = "w-full rounded-xl border border-gold/30 bg-plum-deep/70 px-3 py-2.5 text-cream focus:border-gold focus:outline-none";

function Status({ state, pending }: { state: ContentState | null; pending: boolean }) {
  if (pending) return <p className="flex items-center gap-2 text-sm text-muted"><Loader2 className="size-4 animate-spin" /> Saving…</p>;
  if (state?.error) return <p className="text-sm text-sakura">{state.error}</p>;
  if (state?.ok) return <p className="flex items-center gap-2 text-sm text-gold-soft"><Check className="size-4" /> Saved</p>;
  return null;
}

export function PortraitEditor({ who, label, photo }: { who: "groom" | "bride"; label: string; photo: Photo }) {
  const input = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<ContentState | null>(null);
  const [pending, start] = useTransition();
  const pick = (file: File | undefined) => {
    if (!file) return;
    start(async () => setState(await setPortrait(who, formWith(await shrink(file, "photo")))));
  };
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-gold/20 bg-plum-deep/40 p-4">
      <div className="size-24 shrink-0 rounded-full border-2 border-gold/70 p-1">
        <Image src={photo.src} alt={label} width={192} height={192} className="size-full rounded-full object-cover" />
      </div>
      <div className="min-w-0 space-y-2">
        <p className="text-cream">{label}</p>
        <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
        <button type="button" disabled={pending} onClick={() => input.current?.click()} className={button}>
          <Upload className="size-4" /> Change photo
        </button>
        <Status state={state} pending={pending} />
      </div>
    </div>
  );
}

export function GiftEditor({ gift }: { gift: Gift }) {
  const [preview, setPreview] = useState<string | null>(null);
  const [state, action, pending] = useActionState<ContentState, FormData>(async (prev, form) => {
    const file = form.get("qr");
    if (file instanceof File && file.size > 0) form.set("qr", await shrink(file, "qr"));
    const next = await saveGift(prev, form);
    if (next.ok) setPreview(null); // show the saved QR, not the local preview
    return next;
  }, { ok: false });
  return (
    <section className="card mt-6 p-5">
      <h2 className="font-display text-lg text-gold">ចំណងដៃ · Gift QR</h2>
      <form action={action} className="mt-4 grid gap-5 sm:grid-cols-[12rem_1fr]">
        <label className="block cursor-pointer">
          <span className="mb-1 block text-xs text-muted">KHQR picture (tap to change)</span>
          <div className="rounded-2xl bg-white p-2">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element -- local preview of the chosen file
              <img src={preview} alt="New QR" className="h-auto w-full" />
            ) : gift.qr ? (
              <Image src={gift.qr.src} alt="Current QR" width={gift.qr.width} height={gift.qr.height} className="h-auto w-full" />
            ) : (
              <div className="grid aspect-square place-items-center text-sm text-plum">No QR yet</div>
            )}
          </div>
          <input
            name="qr"
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              setPreview(f ? URL.createObjectURL(f) : null);
            }}
          />
        </label>
        <div className="space-y-3">
          <label className="block">
            <span className="mb-1 block text-xs text-muted">Bank</span>
            <input name="bank" required maxLength={80} defaultValue={gift.bank} className={field} />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-muted">Account name (shown under the QR)</span>
            <input name="holder" required maxLength={80} defaultValue={gift.holder} className={field} />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-muted">Account number (guests can copy it)</span>
            <input name="account" required maxLength={80} defaultValue={gift.account} inputMode="numeric" className={field} />
          </label>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button disabled={pending} className="rounded-full bg-gold px-5 py-2.5 font-semibold text-plum disabled:opacity-60">Save gift details</button>
            <Status state={state.ok || state.error ? state : null} pending={pending} />
          </div>
        </div>
      </form>
    </section>
  );
}

export function GalleryEditor({ photos }: { photos: Photo[] }) {
  const input = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<ContentState | null>(null);
  const [progress, setProgress] = useState("");
  const [pending, start] = useTransition();

  // One request per photo keeps each upload small.
  const add = (files: File[]) =>
    start(async () => {
      let last: ContentState | null = null;
      for (const [i, f] of files.entries()) {
        setProgress(`Uploading ${i + 1} of ${files.length}…`);
        last = await addGalleryPhoto(formWith(await shrink(f, "photo")));
        if (!last.ok) break;
      }
      setProgress("");
      setState(last);
    });
  const run = (job: () => Promise<ContentState>) => start(async () => setState(await job()));

  return (
    <section className="card mt-6 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-lg text-gold">រូបភាព · Gallery <span className="font-serif text-sm text-muted">({photos.length})</span></h2>
        <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { add([...(e.target.files ?? [])]); e.target.value = ""; }} />
        <button type="button" disabled={pending} onClick={() => input.current?.click()} className={button}>
          <ImagePlus className="size-4" /> Add photos
        </button>
      </div>
      <div className="mt-2 min-h-5">{progress ? <p className="flex items-center gap-2 text-sm text-muted"><Loader2 className="size-4 animate-spin" /> {progress}</p> : <Status state={state} pending={pending} />}</div>
      <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {photos.map((p, i) => (
          <li key={p.src} className="overflow-hidden rounded-xl border border-gold/20 bg-plum-deep/40">
            <div className="relative aspect-[4/5]">
              <Image src={p.src} alt={`Gallery photo ${i + 1}`} fill sizes="(min-width: 640px) 220px, 50vw" className="object-cover" />
              <span className="absolute top-1.5 left-1.5 rounded-full bg-plum/80 px-2 text-xs text-cream">{i + 1}</span>
            </div>
            <div className="flex justify-between p-1.5">
              <div className="flex gap-1">
                <button type="button" disabled={pending || i === 0} onClick={() => run(() => moveGalleryPhoto(p.src, -1))} className="rounded-full p-2 text-gold disabled:opacity-30" aria-label="Move earlier"><ArrowUp className="size-4" /></button>
                <button type="button" disabled={pending || i === photos.length - 1} onClick={() => run(() => moveGalleryPhoto(p.src, 1))} className="rounded-full p-2 text-gold disabled:opacity-30" aria-label="Move later"><ArrowDown className="size-4" /></button>
              </div>
              <button
                type="button"
                disabled={pending}
                onClick={() => confirm("Remove this photo from the gallery?") && run(() => removeGalleryPhoto(p.src))}
                className="rounded-full p-2 text-sakura disabled:opacity-30"
                aria-label="Remove photo"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
