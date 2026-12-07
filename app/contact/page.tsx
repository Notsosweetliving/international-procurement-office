import { Brand } from "@/components/app-shell";
import { OfficialBanner, SiteFooter } from "@/components/site-chrome";
import Link from "next/link";
export default function ContactPage() {
  return <main className="public-info"><OfficialBanner /><header><Brand /><Link href="/opportunities">Explore opportunities</Link></header><article><span className="section-label">CONTACT</span><h1>Contact International Procurement Office</h1><p>For procurement intelligence, account support, or product questions, contact:</p><a className="contact-email" href="mailto:intelligence@internationalprocurementoffice.com">intelligence@internationalprocurementoffice.com</a><p className="muted">We have not added a contact form because no transactional email service is configured. Email remains the direct support channel.</p></article><SiteFooter /></main>;
}
