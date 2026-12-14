import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Lim Mengchhun & Darina Chhim at Angkor Wat";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

// Share image: the couple's Angkor Wat photo, framed wide and left clean like a photo card.
// The guest's name travels in the share title (see generateMetadata in page.tsx), not on the image.
// og-base.jpg is cut from public/photos/couple-angkor.jpg: left 222, top 422, 2034x1068, resized to 1200x630.
export default async function Image() {
  const photo = await readFile(join(process.cwd(), "src/assets/og-base.jpg"));
  return new Response(new Uint8Array(photo), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=3600, s-maxage=86400" } });
}
