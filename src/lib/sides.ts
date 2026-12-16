// How the couple files a guest: whose side they are on, and how they are related.
// Shared by the dashboard pickers, the guest list and the sheet. The same values are in the
// check constraints in supabase/schema.sql, so update both together.
export const sideLabels = {
  both: "Both",
  groom: "Groom's side",
  bride: "Bride's side",
} as const;

export const groupLabels = {
  friend: "Friends",
  family: "Family",
  relative: "Relatives",
  other: "Other",
} as const;

export type Side = keyof typeof sideLabels;
export type Group = keyof typeof groupLabels;
export const isSide = (v: unknown): v is Side => typeof v === "string" && Object.hasOwn(sideLabels, v);
export const isGroup = (v: unknown): v is Group => typeof v === "string" && Object.hasOwn(groupLabels, v);
