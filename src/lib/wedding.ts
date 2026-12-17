// Wedding content for the first demo. Later this moves to the `wedding` table.
export const wedding = {
  monogram: "C&N",
  groom: { km: "លីម ម៉េងឈុន", en: "Lim Mengchhun", photo: "/photos/portraits/groom.webp" },
  bride: { km: "ឈឹម ដារីណា", en: "Darina Chhim", photo: "/photos/portraits/bride.webp" },
  coupleShortKm: "ម៉េងឈុន & ដារីណា",
  dateISO: "2027-01-08T17:00:00+07:00",
  dateKm: "ថ្ងៃសុក្រ ទី៨ ខែមករា ឆ្នាំ២០២៧",
  dateEn: "Friday, 8 January 2027",
  timeEn: "5:00 PM",
  timeKm: "ម៉ោង ៥:០០ ល្ងាច",
  coverPhoto: "/photos/cover.webp",
  invitationKm:
    "ខ្ញុំបាទ និងភរិយា សូមគោរពអញ្ជើញ ឯកឧត្តម លោកជំទាវ បងប្អូនញាតិមិត្ត និង មិត្តភក្តិ ចូលរួមជាភ្ញៀវកិត្តិយសក្នុងកម្មវិធីអាពាហ៍ពិពាហ៍របស់យើងខ្ញុំ ដែលនឹងប្រព្រឹត្តទៅនៅថ្ងៃសុក្រ ទី៨ ខែមករា ឆ្នាំ២០២៧ ត្រូវនឹង ថ្ងៃ១កើត ខែបុស្ស ឆ្នាំមមី អដ្ឋស័ក ព.ស. ២៥៧០។\nនៅសាលមហោស្រពស្ទឹងសង្កែ (អាគារ B)។",
  invitationEn:
    "With joy in our hearts, we request the honour of your presence at our wedding celebration.",
  venue: {
    km: "សាលមហោស្រពស្ទឹងសង្កែ (អាគារ B)",
    en: "Stung Sangke Theater (Building B)",
    addressKm: "ក្រុងបាត់ដំបង ខេត្តបាត់ដំបង",
    addressEn: "Battambang City, Battambang Province",
    // Pin at the entrance on Street 501, not the middle of the building.
    lat: 13.107809,
    lng: 103.198841,
    // The couple's own Google Maps link: opens the named place, not just a pin.
    mapsUrl: "https://maps.app.goo.gl/oUwdSaJL58zKWr4s8",
    phone: "+855 99 999 193",
    arriveBy: "5:00 PM",
  },
  schedule: [
    { time: "5:00 AM", km: "ពិធីសំពះពេលាជ័យ", en: "Morning blessing" },
    { time: "6:30 AM", km: "ពិធីពិសាស្លាកំណត់", en: "Areca nut ceremony" },
    { time: "7:30 AM", km: "ពិធីហែជំនូន", en: "Gift procession" },
    { time: "9:30 AM", km: "ពិធីកាត់សក់បង្កក់សិរី", en: "Hair-cutting ceremony" },
    { time: "11:00 AM", km: "ពិធីបង្វិលពពិល សំពះផ្ទឹម សែនចងដៃ បាចផ្កាស្លា", en: "Candle circling, knot-tying and blessing" },
    { time: "12:00 PM", km: "ភ្ញៀវកិត្តិយសពិសាអាហារថ្ងៃត្រង់", en: "Lunch for guests" },
    { time: "5:00 PM", km: "អញ្ជើញភ្ញៀវកិត្តិយសពិសាភោជនាហារ នៅសាលមហោស្រពស្ទឹងសង្កែ (អាគារ B) ខេត្តបាត់ដំបង", en: "Wedding dinner reception" },
  ],
  // Plays from YouTube when a guest taps the music button. If public/music.mp3 exists, that plays instead.
  // Dress code colours, shown above the gallery. Names are read aloud by screen readers.
  dressCode: [
    { hex: "#0D1B38", name: "Navy" },
    { hex: "#4A153E", name: "Plum" },
    { hex: "#F2A2B8", name: "Pink" },
    { hex: "#556B30", name: "Olive green" },
    { hex: "#C4C4C4", name: "Silver grey" },
  ],
  song: { youtubeId: "XKNgycbj1qo", title: "ថ្ងៃដែលរង់ចាំ · ថុល សុភិទិ" },
  // Gift (ចំណងដៃ). Fill with the couple's own details; put their KHQR at /public/gift-qr.png.
  gift: {
    bank: process.env.NEXT_PUBLIC_GIFT_BANK || "ACLEDA Bank",
    holder: process.env.NEXT_PUBLIC_GIFT_HOLDER || "Account holder name",
    account: process.env.NEXT_PUBLIC_GIFT_ACCOUNT || "000 000 000",
  },
};

export type InviteStyle = "A" | "B" | "C";

export const inviteWording: Record<InviteStyle, { above?: string; below: string; en: string }> = {
  A: { above: "សូមគោរពអញ្ជើញ", below: "ចូលរួមជាភ្ញៀវកិត្តិយសក្នុងពិធីអាពាហ៍ពិពាហ៍របស់យើងខ្ញុំ", en: "You are cordially invited to our wedding" },
  B: { above: "ជូនចំពោះ", below: "លិខិតអញ្ជើញពិធីអាពាហ៍ពិពាហ៍", en: "A wedding invitation for you" },
  C: { below: "យើងខ្ញុំរង់ចាំវត្តមានរបស់អ្នក", en: "We can't wait to celebrate with you" },
};

// Share links and Open Graph URLs need the real domain. On Vercel, fall back to the
// project's production domain if NEXT_PUBLIC_SITE_URL was not set.
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
