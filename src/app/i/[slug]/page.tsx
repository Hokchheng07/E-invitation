import type { Metadata } from "next";
import { Invitation } from "@/components/invitation";
import { getGuestBySlug } from "@/lib/guests";
import { siteUrl, wedding } from "@/lib/wedding";

type Props = { params: Promise<{ slug: string }> };

// One share image for every guest, served as a plain file from Vercel's CDN: it loads fast
// and has a known size, which on-device previewers (Messenger's encrypted chats, WhatsApp) need.
// The guest's name travels in the title. og.jpg is cut from public/photos/couple-angkor.jpg:
// left 222, top 422, 2034x1068, resized to 1200x630.
const shareImage = { url: "/og.jpg", width: 1200, height: 630, type: "image/jpeg", alt: "Lim Mengchhun & Darina Chhim at Angkor Wat" };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guest = await getGuestBySlug(slug);
  // Chat apps print og:title under the share image, so it reads as one line:
  // the wedding and couple first, then the guest being invited.
  const couple = `សិរីមង្គលអាពាហ៍ពិពាហ៍ ${wedding.groom.km} ❤️ ${wedding.bride.km}`;
  const title = guest ? `${couple} | សូមគោរពអញ្ជើញ ${guest.display_name}` : couple;
  const description = `${wedding.dateKm} · ${wedding.venue.km} — ${wedding.dateEn}. ចុចដើម្បីបើកលិខិតអញ្ជើញ · Tap to open your invitation.`;
  return {
    title,
    description,
    alternates: { canonical: `/i/${slug}` },
    openGraph: { title, description, type: "website", url: `/i/${slug}`, locale: "km_KH", siteName: wedding.coupleShortKm, images: [{ ...shareImage, secureUrl: new URL(shareImage.url, siteUrl).toString() }] },
    twitter: { card: "summary_large_image", title, description, images: [shareImage] },
  };
}

export default async function GuestInvitation({ params }: Props) {
  const { slug } = await params;
  const guest = await getGuestBySlug(slug);
  // Unknown or mistyped links still open the general invitation instead of a 404.
  return guest ? (
    <Invitation guestName={guest.display_name} slug={guest.slug} style={guest.invite_style} partyMax={guest.party_max} />
  ) : (
    <Invitation />
  );
}
