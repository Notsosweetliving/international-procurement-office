import type { MetadataRoute } from "next";
const base = "https://www.ipo.ngo";
const slugs = ["", "about-us", "affordability-checker", "received-a-letter", "understanding-your-debt", "repayment-options", "financial-difficulties", "dispute-a-debt", "help-and-support", "frequently-asked-questions", "for-businesses", "contact", "complaints", "privacy-policy", "cookie-policy", "terms-of-use", "accessibility"];
export default function sitemap(): MetadataRoute.Sitemap { return ["uk", "us"].flatMap((region) => slugs.map((slug) => ({ url: `${base}/${region}${slug ? `/${slug}` : ""}`, changeFrequency: "monthly" as const }))); }
