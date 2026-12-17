"use client";

import { useActionState, useState } from "react";
import { Check, Minus, Plus, X } from "lucide-react";

import { submitRsvp, type RsvpState } from "@/app/actions";
export function Rsvp({ slug, guestName, partyMax }: { slug?: string; guestName?: string; partyMax: number }) {
  // A lost connection shows a message and keeps the form, instead of breaking the page.
  const action = async (prev: RsvpState, form: FormData): Promise<RsvpState> => {
    try {
      return await submitRsvp(slug ?? "", prev, form);
    } catch {
      return { ok: false, error: "មិនទាន់រក្សាទុកទេ សូមពិនិត្យអ៊ីនធឺណិត រួចព្យាយាមម្តងទៀត · Your reply was not saved yet. Check your internet and try again." };
    }
  };
  const [state, formAction, pending] = useActionState<RsvpState, FormData>(action, { ok: false });
  const [party, setParty] = useState(1);
  const [message, setMessage] = useState("");

  if (!slug) {
    return <p className="card p-6 text-center text-cream/85">សូមបើកតំណភ្ជាប់ផ្ទាល់ខ្លួនរបស់អ្នក ដើម្បីឆ្លើយតប។<br /><span className="font-serif text-sm italic text-muted">Open your personal invitation link to reply.</span></p>;
  }

  return (
    <>
      {state.ok && state.attending === false ? (
        // "Can't attend": thank-you card; the gift KHQR sits right below the RSVP section.
        <div className="card p-8 text-center">
          <p className="font-display text-xl text-gold">អរគុណសម្រាប់ការឆ្លើយតប</p>
          <p className="mt-2 text-cream/90">យើងខ្ញុំនឹកអ្នក! ប្រសិនបើចង់ផ្ញើចំណងដៃ អាចស្កេន QR ខាងក្រោម។</p>
          <p className="font-serif text-sm italic text-muted">We&apos;ll miss you. If you&apos;d like to send a gift (ចំណងដៃ), you can scan below.</p>
        </div>
      ) : state.ok && state.attending ? (
        <div className="card p-8 text-center">
          <div className="mx-auto grid size-12 place-items-center rounded-full bg-gold text-plum"><Check /></div>
          <p className="mt-4 font-display text-xl text-gold">អរគុណ {guestName}!</p>
          <p className="mt-2 text-cream/90">យើងខ្ញុំរង់ចាំជួបអ្នក ({party} នាក់)។</p>
          <p className="font-serif text-sm italic text-muted">We can&apos;t wait to see you. You can change your answer any time.</p>
        </div>
      ) : (
        <form action={formAction} className="card space-y-5 p-6">
          <p className="text-center text-cream/90">សូមជម្រាប {guestName} ថាតើអាចចូលរួមបានដែរឬទេ?<br /><span className="font-serif text-sm italic text-muted">Please let us know if you can join us.</span></p>
          <div>
            <p className="mb-2 text-sm text-muted">ចំនួនអ្នកចូលរួម · Number attending</p>
            <div className="flex items-center justify-between rounded-2xl border border-gold/25 bg-plum-deep/60 p-2">
              <button type="button" onClick={() => setParty((p) => Math.max(1, p - 1))} className="grid size-10 place-items-center rounded-xl text-gold" aria-label="Fewer people"><Minus className="size-4" /></button>
              <span className="font-serif text-2xl" aria-live="polite">{party}</span>
              <button type="button" onClick={() => setParty((p) => Math.min(partyMax, p + 1))} className="grid size-10 place-items-center rounded-xl text-gold" aria-label="More people"><Plus className="size-4" /></button>
            </div>
            <p className="mt-1 text-xs text-muted">Including yourself · up to {partyMax}</p>
            <input type="hidden" name="party" value={party} />
          </div>
          <label className="block">
            <span className="mb-2 block text-sm text-muted">ពាក្យជូនពរ · Message (optional)</span>
            <textarea name="message" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={500} rows={3} className="w-full rounded-2xl border border-gold/25 bg-plum-deep/60 p-3 text-cream placeholder:text-muted/70 focus:border-gold focus:outline-none" placeholder="Send your wishes to the couple…" />
          </label>
          {state.error && <p role="alert" className="text-sm text-sakura">{state.error}</p>}
          <div className="grid grid-cols-2 gap-3">
            <button name="attending" value="no" disabled={pending} className="inline-flex items-center justify-center gap-2 rounded-full border border-sakura/50 py-3 text-sakura disabled:opacity-60">
              <X className="size-4" /> មិនអាចមកបាន
            </button>
            <button name="attending" value="yes" disabled={pending} className="inline-flex items-center justify-center gap-2 rounded-full bg-gold py-3 font-semibold text-plum disabled:opacity-60">
              <Check className="size-4" /> ចូលរួម
            </button>
          </div>
        </form>
      )}

    </>
  );
}
