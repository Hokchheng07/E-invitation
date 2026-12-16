import { sheetKeyMatches } from "@/lib/auth";
import { listGuestsWithStatus } from "@/lib/guests";
import { groupLabels, sideLabels } from "@/lib/sides";
import { siteUrl } from "@/lib/wedding";

// Guest list as CSV for Google Sheets: =IMPORTDATA("<this URL>") in a sheet shows every guest
// and refreshes on its own (about once an hour). The secret key in the URL is the only protection,
// so the link is shown only on the dashboard.
export async function GET(_req: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!sheetKeyMatches(key)) return new Response("Not found", { status: 404 });

  const { guests } = await listGuestsWithStatus();
  const rows = [
    ["Name", "Side", "Group", "Max people", "Opened", "RSVP", "People coming", "Gift sent", "Message", "Invitation link", "Added"],
    ...guests.map((g) => [
      g.display_name,
      sideLabels[g.side],
      groupLabels[g.guest_group],
      g.party_max,
      g.viewed ? "Yes" : "No",
      g.rsvp === "yes" ? "Coming" : g.rsvp === "no" ? "Not coming" : "No reply",
      g.rsvp === "yes" ? g.party_size ?? 1 : "",
      g.gift ? "Yes" : "",
      g.last_message ?? "",
      `${siteUrl}/i/${g.slug}`,
      g.created_at.slice(0, 10),
    ]),
  ];
  // Quote every cell. A leading = + - @ is prefixed with ' so a sheet never runs a guest's text as a formula.
  const cell = (v: string | number) => {
    const s = String(v).replace(/\r?\n/g, " ");
    return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
  };
  const csv = rows.map((r) => r.map(cell).join(",")).join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
