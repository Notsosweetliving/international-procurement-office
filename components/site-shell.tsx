"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { footerLinks, href, primaryLinks, regionName, type Region } from "@/lib/site";
import { ArrowIcon, BrandMark, FlagIcon } from "./ui-icons";

export function Brand({ region }: { region: Region }) {
  return <Link className="brand" href={href(region)} aria-label="IPO Group home"><BrandMark /><span className="brand-copy"><strong>IPO Group</strong><small>International Portfolio Office</small></span></Link>;
}

export function SiteShell({ region, children }: { region: Region; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const suffix = pathname?.replace(/^\/(uk|us)(?=\/|$)/, "") || "";
  const nav = <>{primaryLinks.map(([label, slug]) => <Link key={slug} href={href(region, slug)} aria-current={pathname === href(region, slug) ? "page" : undefined} onClick={() => setOpen(false)}>{label}</Link>)}</>;
  return <div className="site-shell">
    <div className="topline"><div className="container topline-inner"><span>Making financial recovery more manageable.</span><span>Public demonstration · No account or payment services are active</span></div></div>
    <header className="site-header"><div className="container header-inner"><Brand region={region} /><nav className="desktop-nav" aria-label="Primary navigation">{nav}</nav><div className="header-actions"><Link className="header-payment" href={href(region, "make-a-payment")}>Make a Payment</Link><Link className="button button-navy header-account" href={href(region, "manage-your-account")}>My Account</Link><label className="region-choice"><span className="sr-only">Choose country</span><span className="region-choice-flag" aria-hidden="true"><FlagIcon region={region} /><ArrowIcon direction="chevron-down" /></span><select aria-label="Choose country" value={region} onChange={(event) => { router.push(`/${event.target.value}${suffix}`); }}><option value="uk">UK</option><option value="us">US</option></select></label><button className="menu-toggle" type="button" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} onClick={() => setOpen(!open)}><span /><span /><span /></button></div></div>{open ? <nav className="mobile-nav" aria-label="Mobile navigation">{nav}<Link href={href(region, "make-a-payment")} onClick={() => setOpen(false)}>Make a Payment</Link><Link href={href(region, "manage-your-account")} onClick={() => setOpen(false)}>My Account</Link></nav> : null}</header>
    <main id="main-content">{children}</main>
    <footer className="site-footer"><div className="container"><div className="footer-top"><div><Brand region={region} /><p>A clearer, more approachable way to understand financial options. This site is a demonstration of proposed services.</p></div><div><h2>Explore</h2><nav aria-label="Footer navigation">{footerLinks.map(([label, slug]) => <Link key={slug} href={href(region, slug)}>{label}</Link>)}</nav></div><div><h2>Your region</h2><p>Current site: {regionName(region)}</p><Link href={`/uk${suffix}`}>United Kingdom</Link><Link href={`/us${suffix}`}>United States</Link><p className="footer-small">No automatic location redirect.</p></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} IPO Group. Provisional brand pending legal review.</span><span>No affiliation with the independent support organisations linked on this site.</span></div></div></footer>
  </div>;
}

export function Notice({ children, tone = "blue" }: { children: React.ReactNode; tone?: "blue" | "green" | "amber" }) { return <div className={`notice notice-${tone}`} role="note">{children}</div>; }

export function ServiceCard({ eyebrow, title, body, link, href: destination }: { eyebrow: string; title: string; body: string; link: string; href: string }) {
  return <Link className="service-card" href={destination}><span className="service-eyebrow">{eyebrow}</span><h3>{title}</h3><p>{body}</p><span className="card-link">{link} <ArrowIcon direction="up-right" /></span></Link>;
}

export function HeroIllustration() {
  return <svg className="hero-art" viewBox="0 0 640 520" role="img" aria-label="Illustration of a clear financial path and balanced monthly budget" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="art-bg" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#e9f2f1"/><stop offset="1" stopColor="#f3f6f7"/></linearGradient></defs><rect x="20" y="20" width="600" height="480" rx="34" fill="url(#art-bg)"/><circle cx="506" cy="126" r="60" fill="#d5e7e5"/><circle cx="115" cy="398" r="74" fill="#d5e7e5"/><path d="M93 365c83-15 104-145 190-147 69-2 89 92 155 77 48-11 60-55 106-84" fill="none" stroke="#76a5a4" strokeWidth="9" strokeLinecap="round" strokeDasharray="1 20"/><rect x="150" y="102" width="346" height="292" rx="24" fill="#fff" stroke="#d7e2e8" strokeWidth="2"/><rect x="178" y="132" width="290" height="36" rx="9" fill="#edf3f5"/><rect x="194" y="145" width="109" height="10" rx="5" fill="#a2b9c5"/><rect x="179" y="190" width="139" height="151" rx="15" fill="#102a43"/><rect x="201" y="212" width="93" height="8" rx="4" fill="#86b9b4"/><rect x="201" y="234" width="62" height="8" rx="4" fill="#e6f4f1"/><rect x="201" y="282" width="96" height="34" rx="8" fill="#d6e8df"/><path d="M350 310v-39m31 39v-76m31 76v-103m31 103v-63" stroke="#72a5a2" strokeWidth="20" strokeLinecap="round"/><path d="M341 328h113" stroke="#c9d9e1" strokeWidth="2"/><circle cx="472" cy="380" r="61" fill="#f2f8f6" stroke="#87b5a3" strokeWidth="9"/><path d="m444 381 18 18 36-39" fill="none" stroke="#277564" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round"/><rect x="96" y="330" width="101" height="74" rx="15" fill="#fff" stroke="#d7e2e8" strokeWidth="2"/><circle cx="125" cy="355" r="9" fill="#8ab8b4"/><path d="M146 355h27M117 379h55" stroke="#afc4cf" strokeWidth="7" strokeLinecap="round"/></svg>;
}
