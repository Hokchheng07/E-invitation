import { isSignedIn } from "@/lib/auth";
import { createBackup, today } from "@/lib/backup";

// "Download backup" on the dashboard.
export async function GET() {
  if (!(await isSignedIn())) return new Response("Please sign in first.", { status: 401 });
  const { body } = await createBackup();
  return new Response(body, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="wedding-guests-${today()}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
