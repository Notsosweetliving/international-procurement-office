import { notFound } from "next/navigation";
import { isRegion } from "@/lib/site";
import { SiteShell } from "@/components/site-shell";

export default async function RegionLayout({ children, params }: { children: React.ReactNode; params: Promise<{ region: string }> }) {
  const { region } = await params;
  if (!isRegion(region)) notFound();
  return <SiteShell region={region}>{children}</SiteShell>;
}
