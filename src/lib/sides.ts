// Groups the couple can file a guest under. Shared by the dashboard picker, the guest list and the sheet.
// Adding one here also needs the check constraint on guests.side updated (see supabase/schema.sql).
export const sideLabels = {
  both: "Both",
  groom: "Groom's side",
  bride: "Bride's side",
  family: "Family / relatives",
  friend: "Friends",
} as const;

export type Side = keyof typeof sideLabels;
export const isSide = (v: unknown): v is Side => typeof v === "string" && Object.hasOwn(sideLabels, v);
