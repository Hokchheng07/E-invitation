# Wedding e-invitation (first demo)

Next.js 16.5 · React 19 · Tailwind CSS v4 · Supabase · deployed on Vercel.

## Run it

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
```

- Invitation without a guest name: `/`
- Couple dashboard: `/dashboard` (passcode from `DASHBOARD_PASSCODE`, default `demo1234` if unset)
- A guest's invitation: `/i/<slug>`, created from the dashboard
- Share image for a guest: `/i/<slug>/opengraph-image`

Without Supabase keys, guests are saved to `.data/guests.json` so the demo works locally.
(That file store does not persist on Vercel, so add Supabase before deploying.)

## Supabase

1. Create a project, open **SQL Editor**, run `supabase/schema.sql`.
2. In `.env.local` set `NEXT_PUBLIC_SUPABASE_URL`, and paste the **secret** key
   (Project Settings → API Keys → Secret keys, `sb_secret_…`) into `SUPABASE_SECRET_KEY`.
   Add the same two in Vercel's environment variables. The secret key is used only on the server;
   tables have RLS on with no public policies, so the publishable key alone cannot read guest lists.

## Backups

- Deleting a guest only hides them; restore them from "Deleted guests" on the dashboard.
- Vercel calls `/api/backup` every day (`vercel.json`, about 1 AM in Cambodia). It saves all guests and replies
  as one file per day in the private Supabase Storage bucket `guest-backups`. It needs `CRON_SECRET` in Vercel.
- "Download backup" on the dashboard saves the same file to your device. "Restore" adds only what is missing.
- "Download PDF" is a printable guest list (`src/lib/guest-pdf.ts`). It cannot be restored from.
- Uploaded pictures are not in the backup file. Keep the originals.

## Your content

- Text, schedule, venue: `src/lib/wedding.ts`
- Cover and share photo: `public/photos/couple-angkor.jpg`, `src/assets/og-base.jpg`
- Gallery: drop photos in `public/photos/gallery/` (sorted by file name)
- Gift KHQR: save as `public/gift-qr.png`; bank details in `NEXT_PUBLIC_GIFT_*`
- Music: save a licensed track as `public/music.mp3` (the play button appears automatically)

## Notes

- Share images are drawn with HarfBuzz + sharp (`src/lib/shaped-text.ts`) because `next/og`
  breaks Khmer clusters such as ជូនចំពោះ and សិរីមង្គល.
- Ornaments (monogram, corners, petals) are original SVGs in `src/components/`.
- Set `NEXT_PUBLIC_SITE_URL` to the real domain before sending links.
