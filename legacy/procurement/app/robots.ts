import type { MetadataRoute } from "next";

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? (host ? `https://${host}` : "http://localhost:3000");

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/opportunities", "/dashboard"],
      disallow: ["/api/", "/admin", "/saved", "/saved-searches", "/company", "/suppliers", "/settings", "/onboarding", "/login", "/signup"],
      ...(process.env.IPO_DEMO_MODE === "true" ? { disallow: ["/opportunities/demo-", "/api/", "/admin", "/saved", "/saved-searches", "/company", "/suppliers", "/settings", "/onboarding", "/login", "/signup"] } : {}),
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
