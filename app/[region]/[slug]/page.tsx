import type { Metadata } from "next";
import Link from "next/link";
import { ArrowIcon } from "@/components/ui-icons";
import { notFound } from "next/navigation";
import { AffordabilityChecker } from "@/components/affordability-checker";
import { DemoPayment, DemoPortal } from "@/components/demo-experiences";
import { Notice } from "@/components/site-shell";
import { faq, href, isRegion, pageContent, supportResources, type Region } from "@/lib/site";

const slugs = ["about-us", "affordability-checker", "manage-your-account", "make-a-payment", "received-a-letter", "understanding-your-debt", "repayment-options", "financial-difficulties", "dispute-a-debt", "help-and-support", "frequently-asked-questions", "for-businesses", "contact", "complaints", "privacy-policy", "cookie-policy", "terms-of-use", "accessibility"];

export function generateStaticParams() { return ["uk", "us"].flatMap((region) => slugs.map((slug) => ({ region, slug }))); }

export async function generateMetadata({ params }: { params: Promise<{ region: string; slug: string }> }): Promise<Metadata> {
  const { region, slug } = await params;
  if (!isRegion(region) || !slugs.includes(slug)) return { title: "Page unavailable", robots: { index: false } };
  const title = slug === "affordability-checker" ? "Free affordability checker" : slug === "manage-your-account" ? "Account demonstration" : slug === "make-a-payment" ? "Payment demonstration" : pageContent(slug, region)?.title ?? "IPO Group";
  return { title, description: slug === "affordability-checker" ? "Calculate an indicative monthly budget privately in your browser. No account or data submission required." : pageContent(slug, region)?.lead, robots: ["manage-your-account", "make-a-payment"].includes(slug) ? { index: false, follow: false } : undefined };
}

export default async function ContentRoute({ params }: { params: Promise<{ region: string; slug: string }> }) {
  const { region: value, slug } = await params;
  if (!isRegion(value) || !slugs.includes(slug)) notFound();
  const region: Region = value;
  if (slug === "affordability-checker") return <AffordabilityChecker region={region} />;
  if (slug === "manage-your-account") return <DemoPortal region={region} />;
  if (slug === "make-a-payment") return <DemoPayment region={region} />;
  const content = pageContent(slug, region);
  if (!content) notFound();
  const isPolicy = ["privacy-policy", "cookie-policy", "terms-of-use", "complaints"].includes(slug);
  const showResources = ["help-and-support", "financial-difficulties"].includes(slug);
  return <div className="container page-wrap"><div className="page-hero"><span className="eyebrow">IPO GROUP / {region.toUpperCase()}</span><h1>{content.title}</h1><p>{content.lead}</p></div>{isPolicy ? <Notice tone="amber">This is a provisional demonstration page. It requires professional legal and regulatory review before operational services launch.</Notice> : null}<div className="content-layout"><article className="content-article">{content.sections.map((section) => <section key={section.title}><h2>{section.title}</h2><p>{section.body}</p></section>)}{slug === "frequently-asked-questions" ? <div className="faq-list">{faq.map(([question, answer]) => <details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div> : null}{showResources ? <section><h2>Independent resources</h2><p>These links lead to organisations outside IPO Group. There is no partnership, endorsement or affiliation.</p><div className="resource-list">{supportResources[region].map((resource) => <a key={resource.name} href={resource.url} target="_blank" rel="noopener noreferrer"><span><strong>{resource.name}</strong><small>{resource.description}</small></span><ArrowIcon direction="up-right" /></a>)}</div></section> : null}{content.action ? <Link className="button button-navy" href={href(region, content.action[1])}>{content.action[0]} <ArrowIcon /></Link> : null}</article><aside className="content-aside"><span className="eyebrow">EXPLORE MORE</span><h2>Helpful next steps</h2><Link href={href(region, "affordability-checker")}>Use the affordability checker <ArrowIcon /></Link><Link href={href(region, "received-a-letter")}>Verify a letter <ArrowIcon /></Link><Link href={href(region, "help-and-support")}>Find independent support <ArrowIcon /></Link><p>No personal or financial details are collected on this page.</p></aside></div></div>;
}
