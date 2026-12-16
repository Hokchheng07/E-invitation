import { createHash, timingSafeEqual } from "node:crypto";
import { saveDailyBackup } from "@/lib/backup";

// Called once a day by Vercel (see vercel.json), which sends CRON_SECRET in the Authorization header.
// Without that variable the route stays closed.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const hash = (v: string) => createHash("sha256").update(v).digest();
  if (!secret || !timingSafeEqual(hash(req.headers.get("authorization") ?? ""), hash(`Bearer ${secret}`))) {
    return new Response("Not found", { status: 404 });
  }
  try {
    return Response.json({ ok: true, ...(await saveDailyBackup()) });
  } catch (e) {
    console.error("Daily backup failed:", e);
    return Response.json({ ok: false }, { status: 500 });
  }
}
