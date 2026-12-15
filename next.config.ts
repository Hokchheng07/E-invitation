import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components is off for the first demo: every guest page renders on
  // request so its personalised <title> and Open Graph tags are in the HTML.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Loaded from node_modules at runtime (HarfBuzz ships a .wasm file next to its JS).
  serverExternalPackages: ["harfbuzzjs", "sharp"],
  // Server code reads these files at request time (gallery list, photo sizes, QR and
  // music checks, share-image fonts). Vercel functions leave out public/ unless listed.
  outputFileTracingIncludes: {
    "/**": ["./public/photos/**/*", "./public/gift-qr.png", "./public/music.mp3", "./src/assets/fonts/**/*"],
  },
  // Guest pages stay out of search engines through a response header, not a robots meta tag:
  // some chat apps skip the link preview when the page itself says noindex/nofollow.
  async headers() {
    return [{ source: "/i/:slug*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
  images: {
    // Photos are already WebP from the photographer: re-encode to WebP only, at high quality.
    formats: ["image/webp"],
    qualities: [75, 90],
    // Portraits, gallery photos and the QR uploaded from the dashboard live in Supabase Storage.
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" }],
  },
  experimental: {
    // Dashboard uploads go through Server Actions. The browser shrinks photos first, so this is headroom;
    // Vercel itself refuses request bodies over 4.5 MB.
    serverActions: { bodySizeLimit: "4mb" },
  },
};

export default nextConfig;
