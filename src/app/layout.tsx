import type { Metadata, Viewport } from "next";
import { Moul, Noto_Serif_Khmer, Lora } from "next/font/google";
import { siteUrl, wedding } from "@/lib/wedding";
import "./globals.css";

const moul = Moul({ weight: "400", subsets: ["khmer", "latin"], variable: "--font-moul", display: "swap" });
const notoKhmer = Noto_Serif_Khmer({ weight: ["400", "600"], subsets: ["khmer", "latin"], variable: "--font-noto-khmer", display: "swap" });
const lora = Lora({ weight: ["400", "500", "600"], style: ["normal", "italic"], subsets: ["latin"], variable: "--font-lora", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${wedding.coupleShortKm} — លិខិតអញ្ជើញអាពាហ៍ពិពាហ៍`,
  description: `${wedding.groom.en} & ${wedding.bride.en} · ${wedding.dateEn} · ${wedding.venue.en}`,
};

export const viewport: Viewport = {
  themeColor: "#301c32",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="km" className={`${moul.variable} ${notoKhmer.variable} ${lora.variable}`}>
      <body className="min-h-dvh font-khmer">{children}</body>
    </html>
  );
}
