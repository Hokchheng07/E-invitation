import { wedding } from "@/lib/wedding";

export function GET() {
  const start = new Date(wedding.dateISO);
  const end = new Date(start.getTime() + 4 * 60 * 60 * 1000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//e-invitation//EN",
    "BEGIN:VEVENT",
    `UID:wedding-${fmt(start)}@e-invitation`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:Wedding of ${wedding.groom.en} & ${wedding.bride.en}`,
    `LOCATION:${wedding.venue.en}\\, ${wedding.venue.addressEn}`,
    `GEO:${wedding.venue.lat};${wedding.venue.lng}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  return new Response(ics, {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="wedding.ics"' },
  });
}
