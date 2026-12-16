import type { NextConfig } from "next";

// Allow photos from your Supabase storage host (taken from the site address in .env.local).
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const parsed = supabaseUrl ? new URL(supabaseUrl) : null;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: parsed
      ? [
          {
            protocol: parsed.protocol === "http:" ? "http" : "https",
            hostname: parsed.hostname,
            port: parsed.port,
            pathname: "/storage/v1/**",
          },
        ]
      : [],
    // Only while testing on your own computer; never in production.
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== "production",
  },
};

export default nextConfig;
