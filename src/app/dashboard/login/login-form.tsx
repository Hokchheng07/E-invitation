"use client";

import { useActionState } from "react";
import { login } from "@/app/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, {});
  return (
    <form action={action} className="mt-6 space-y-3 text-left">
      <label className="block text-sm text-muted" htmlFor="passcode">Passcode</label>
      <input id="passcode" name="passcode" type="password" autoComplete="current-password" required className="w-full rounded-xl border border-gold/30 bg-plum-deep/70 px-4 py-3 text-cream focus:border-gold focus:outline-none" />
      {state.error && <p className="text-sm text-sakura">{state.error}</p>}
      <button disabled={pending} className="w-full rounded-full bg-gold py-3 font-semibold text-plum disabled:opacity-60">Sign in</button>
    </form>
  );
}
