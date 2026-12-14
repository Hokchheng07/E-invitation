import type { Metadata } from "next";
import { Invitation } from "@/components/invitation";
import { getGuestBySlug } from "@/lib/guests";
import { wedding } from "@/lib/wedding";

type Props = { params: Promise<{ slug: string }> };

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
    robots: { index: false, follow: false },
    openGraph: { title, description, type: "website", url: `/i/${slug}`, locale: "km_KH", siteName: wedding.coupleShortKm },
    twitter: { card: "summary_large_image", title, description },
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
