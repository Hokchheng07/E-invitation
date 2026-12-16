import { isSignedIn } from "@/lib/auth";
import { today } from "@/lib/backup";
import { guestListPdf } from "@/lib/guest-pdf";
import { listGuestsWithStatus } from "@/lib/guests";

// "Download PDF" on the dashboard: the guest list for reading and printing.
export async function GET() {
  if (!(await isSignedIn())) return new Response("Please sign in first.", { status: 401 });
  const { guests } = await listGuestsWithStatus();
  const pdf = await guestListPdf(guests, today());
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="wedding-guests-${today()}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
