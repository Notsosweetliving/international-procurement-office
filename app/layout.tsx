import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "IPO Group | Making financial recovery more manageable", template: "%s | IPO Group" },
  description: "Explore a free, private affordability checker and clear financial support information from IPO Group, a provisional financial recovery platform.",
  applicationName: "IPO Group",
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><a className="skip-link" href="#main-content">Skip to content</a>{children}</body></html>;
}
