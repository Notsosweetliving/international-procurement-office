import Link from "next/link";
import type { CompanyProfile } from "@/lib/opportunities/types";
import { CompanyProfileProvider } from "./use-company-profile";
import { Icon } from "./icons";
import Image from "next/image";
import { SiteFooter } from "./site-chrome";
const nav = [
  ["grid", "Intelligence", "/dashboard"],
  ["search", "Opportunities", "/opportunities"],
  ["bookmark", "Saved", "/saved"],
  ["building", "Company", "/company"],
];
export function Brand() {
  return (
    <Link href="/" className="brand">
      <Image
        className="brand-seal"
        src="/ipo-logo.png"
        alt=""
        width={56}
        height={56}
        priority
      />
    </Link>
  );
}
export function AppShell({
  children,
  profile,
  email,
  authenticated,
}: {
  children: React.ReactNode;
  profile: CompanyProfile | null;
  email?: string;
  authenticated: boolean;
}) {
  const label = profile?.name || email;
  const guestDestination = (path: string) => `/login?next=${encodeURIComponent(path)}`;
  return (
    <CompanyProfileProvider initialProfile={profile} authenticated={authenticated}>
      <div className="app-shell">
        <aside className="sidebar">
          <Brand />
          <nav>
            {nav.map(([i, l, h]) => (
              <Link href={!authenticated && (h === "/saved" || h === "/company") ? guestDestination(h) : h} key={h}>
                <Icon name={i} />
                <span>{l}</span>
              </Link>
            ))}
          </nav>
          <div className="sidebar-foot">
            {!authenticated ? <div className="guest-auth-links"><Link href="/login">Sign In</Link><Link href="/signup">Create Account</Link></div> : null}
            {authenticated ? <>
            <Link href="/settings">
              <Icon name="settings" />
              <span>Settings</span>
            </Link>
            <div className="account">
              <span>{label?.slice(0, 2).toUpperCase()}</span>
              <div>
                <strong>{label}</strong>
                <small>Private workspace</small>
              </div>
            </div>
            </> : null}
          </div>
        </aside>
        <div className="mobilebar">
          <Brand />
          {authenticated ? <Link href="/opportunities" aria-label="Search opportunities"><Icon name="search" /></Link> : <Link className="mobile-sign-in" href="/login">Sign In</Link>}
        </div>
        <main className="app-main">{children}<SiteFooter authenticated={authenticated} /></main>
        <nav className="mobile-nav">
          {nav.map(([i, l, h]) => (
            <Link href={!authenticated && (h === "/saved" || h === "/company") ? guestDestination(h) : h} key={h}>
              <Icon name={i} />
              <small>{l}</small>
            </Link>
          ))}
        </nav>
      </div>
    </CompanyProfileProvider>
  );
}
