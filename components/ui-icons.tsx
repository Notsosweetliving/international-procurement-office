import type { Region } from "@/lib/site";

export function ArrowIcon({ direction = "right" }: { direction?: "right" | "up-right" | "chevron-down" }) {
  const path = direction === "up-right" ? <path d="M5 19 19 5M8 5h11v11" /> : direction === "chevron-down" ? <path d="m5 9 7 7 7-7" /> : <path d="M4 12h16m-7-7 7 7-7 7" />;
  return <svg className="ui-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{path}</svg>;
}

export function BrandMark() {
  return <svg className="brand-mark" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><rect width="64" height="64" rx="16" fill="#102a43"/><path d="M12 14h8v36h-8zm15 0h14c9 0 15 6 15 14s-6 14-15 14h-6v8h-8zm8 8v12h6c5 0 7-2 7-6s-2-6-7-6z" fill="#fff" fillRule="evenodd"/><circle cx="53" cy="49" r="4" fill="#81b5a8"/></svg>;
}

export function FlagIcon({ region }: { region: Region }) {
  if (region === "uk") return <svg className="flag-icon" viewBox="0 0 30 20" role="img" aria-label="United Kingdom flag"><defs><clipPath id="flag-uk-clip"><rect width="30" height="20" rx="2"/></clipPath></defs><g clipPath="url(#flag-uk-clip)"><rect width="30" height="20" fill="#012169"/><path d="M-2-2 32 22M32-2-2 22" stroke="#fff" strokeWidth="6"/><path d="M-2-2 32 22M32-2-2 22" stroke="#c8102e" strokeWidth="2.5"/><path d="M15 0v20M0 10h30" stroke="#fff" strokeWidth="7"/><path d="M15 0v20M0 10h30" stroke="#c8102e" strokeWidth="3.5"/></g></svg>;
  return <svg className="flag-icon" viewBox="0 0 30 20" role="img" aria-label="United States flag"><defs><clipPath id="flag-us-clip"><rect width="30" height="20" rx="2"/></clipPath></defs><g clipPath="url(#flag-us-clip)"><rect width="30" height="20" fill="#fff"/>{[0, 3.08, 6.16, 9.24, 12.32, 15.4, 18.48].map((y) => <rect key={y} y={y} width="30" height="1.54" fill="#b22234"/>)}<rect width="12.5" height="10.8" fill="#3c3b6e"/>{[2, 5, 8].flatMap((x) => [2, 5.2, 8.4].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r=".65" fill="#fff"/>))}</g></svg>;
}
