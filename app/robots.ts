import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots { return { rules: { userAgent: "*", allow: "/", disallow: ["/uk/manage-your-account", "/us/manage-your-account", "/uk/make-a-payment", "/us/make-a-payment"] } }; }
