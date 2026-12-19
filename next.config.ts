import type { NextConfig } from "next";
import { existsSync } from "node:fs";
import { join } from "node:path";

/** Which of the new portrait files are in public/images (checked at build time). */
const has = (f: string) => (existsSync(join(process.cwd(), "public", "images", f)) ? "1" : "");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_HAS_HERO_PORTRAIT: has("hero-portrait.jpg"),
    NEXT_PUBLIC_HAS_ABOUT_PORTRAIT: has("about-portrait.jpg"),
  },
  // the private post studio is never indexed, whatever a crawler ignores in robots.txt
  async headers() {
    return [{ source: "/studio/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }, { source: "/studio", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    // photos uploaded from /admin live in Supabase Storage
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" }],
  },
};

export default nextConfig;
