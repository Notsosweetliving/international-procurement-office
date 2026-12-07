import type { MetadataRoute } from "next";

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? (host ? `https://${host}` : "http://localhost:3000");

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/opportunities", "/dashboard"].map((path) => ({
    url: `${baseUrl}${path}`,
    changeFrequency: "daily" as const,
  }));
}
