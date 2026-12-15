import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHmac, timingSafeEqual } from "node:crypto";

// Demo sign-in for the couple: one shared passcode, stored as a signed cookie.
// Swap for Supabase Auth magic links once the project is set up.
const COOKIE = "couple_session";
const MAX_AGE = 60 * 60 * 24 * 30;

// The fallbacks are for local development only. In production a missing value
// would let anyone forge a session or sign in with the demo passcode.
function required(name: "SESSION_SECRET" | "DASHBOARD_PASSCODE", devFallback: string) {
  const v = process.env[name];
  if (v) return v;
  if (process.env.NODE_ENV === "production") throw new Error(`${name} is not set`);
  return devFallback;
}
function secret() {
  return required("SESSION_SECRET", "dev-only-secret-change-me");
}
function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

// Secret key in the Google Sheets link. It is derived from SESSION_SECRET, so changing that
// secret also turns off any old sheet link.
export function sheetKey() {
  return sign("guest-sheet-v1").slice(0, 32);
}
export function sheetKeyMatches(input: string) {
  const a = Buffer.from(input);
  const b = Buffer.from(sheetKey());
  return a.length === b.length && timingSafeEqual(a, b);
}

export function passcodeMatches(input: string) {
  const expected = required("DASHBOARD_PASSCODE", "demo1234");
  const a = Buffer.from(input);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function startSession() {
  const exp = String(Date.now() + MAX_AGE * 1000);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: MAX_AGE,
    path: "/",
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isSignedIn() {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return false;
  const [exp, sig] = raw.split(".");
  if (!exp || !sig || sign(exp) !== sig) return false;
  return Number(exp) > Date.now();
}

export async function requireCouple() {
  if (!(await isSignedIn())) redirect("/dashboard/login");
}
