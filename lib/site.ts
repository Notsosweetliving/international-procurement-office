export type Region = "uk" | "us";
export const isRegion = (value: string): value is Region => value === "uk" || value === "us";
export const regionName = (region: Region) => region === "uk" ? "United Kingdom" : "United States";
export const currency = (region: Region) => region === "uk" ? "GBP" : "USD";
export const money = (value: number, region: Region) => new Intl.NumberFormat(region === "uk" ? "en-GB" : "en-US", { style: "currency", currency: currency(region), maximumFractionDigits: 2 }).format(value);
export const href = (region: Region, slug = "") => `/${region}${slug ? `/${slug}` : ""}`;

export const primaryLinks = [
  ["Home", ""], ["Manage Your Account", "manage-your-account"], ["Affordability Checker", "affordability-checker"],
  ["Help & Support", "help-and-support"], ["About Us", "about-us"], ["For Businesses", "for-businesses"],
] as const;

export const footerLinks = [
  ["About IPO Group", "about-us"], ["Help & Support", "help-and-support"], ["Contact", "contact"],
  ["Privacy Policy", "privacy-policy"], ["Cookie Policy", "cookie-policy"], ["Terms of Use", "terms-of-use"],
  ["Accessibility", "accessibility"], ["Complaints", "complaints"], ["Financial Support", "financial-difficulties"],
] as const;

export const supportResources = {
  uk: [
    { name: "StepChange", description: "Free, impartial debt advice online and by phone.", url: "https://www.stepchange.org/how-we-help/debt-helpline.aspx" },
    { name: "National Debtline", description: "Free, confidential debt advice and practical guides.", url: "https://nationaldebtline.org/get-help/" },
    { name: "MoneyHelper", description: "Guidance and a directory of free debt advisers.", url: "https://www.moneyhelper.org.uk/en/money-troubles/dealing-with-debt/help-if-youre-struggling-with-debt" },
    { name: "Citizens Advice", description: "Independent help with bills, budgeting and debt concerns.", url: "https://www.citizensadvice.org.uk/debt-and-money/budgeting1/get-help-with-bills/" },
  ],
  us: [
    { name: "Consumer Financial Protection Bureau", description: "Federal information on debt collection and consumer rights.", url: "https://www.consumerfinance.gov/consumer-tools/debt-collection/" },
    { name: "Federal Trade Commission", description: "Consumer guidance on debt collection and recognizing unfair practices.", url: "https://consumer.ftc.gov/articles/debt-collection-faqs-0" },
    { name: "National Foundation for Credit Counseling", description: "Find a member agency for nonprofit financial counseling.", url: "https://www.nfcc.org/faqs/i-need-help-and-would-like-to-contact-a-financial-counselor-how-do-i-find-an-nfcc-member-agency/" },
  ],
} as const;

export const faq = [
  ["Can I access a real account here?", "No. Account pages show fictional examples only. IPO Group does not offer customer account access at this stage."],
  ["Do I need an account to use the affordability checker?", "No. The checker works in your browser without registration. Your entries are not sent to IPO Group or saved by this site."],
  ["How can I verify a debt or a letter?", "Do not enter personal details or make a payment through an unverified link. Contact the named organization using independently verified contact details and request written information about the debt."],
  ["What if I cannot afford a payment?", "Protect essential living costs and priority commitments. The checker will not recommend a payment when the available amount is zero or negative. Independent support resources are listed on this site."],
  ["Can I arrange repayment here?", "No. Payment and arrangement screens are demonstrations. No payment, commitment or agreement can be made through this site."],
] as const;

export type ContentPage = { title: string; lead: string; sections: { title: string; body: string }[]; action?: [string, string] };
export function pageContent(slug: string, region: Region): ContentPage | null {
  const uk = region === "uk";
  const pages: Record<string, ContentPage> = {
    "about-us": { title: "About IPO Group", lead: "Making financial recovery more manageable.", sections: [
      { title: "Our direction", body: "International Portfolio Office (IPO Group) is a provisional brand for a proposed financial recovery and affordability platform. We are developing a more understandable, transparent and respectful experience for people navigating financial commitments." },
      { title: "What is available today", body: "Our free affordability checker and educational resources are available now. Account, collection and payment operations are demonstrations only. We do not represent that IPO Group is currently authorized to collect debt or provide regulated financial advice." },
      { title: "How we intend to work", body: "Understanding, dignity and financial accessibility guide the design of our proposed services. Operational activities will require appropriate legal review, permissions and safeguards before launch." },
    ] },
    "received-a-letter": { title: "Received a letter?", lead: "Take time to verify correspondence before sharing information or making a payment.", sections: [
      { title: "Check the sender", body: "Use an independently found website or telephone number for the organization named in the letter. Do not rely only on a link, QR code or number printed in an unexpected message." },
      { title: "Ask for the details", body: uk ? "Request written information about the balance, original creditor and why you are being contacted. If the matter is unfamiliar, seek independent advice before deciding what to do." : "Ask for the creditor, amount and validation information. If the debt is unfamiliar, review your dispute rights and seek independent guidance before deciding what to do." },
      { title: "This website is a demonstration", body: "IPO Group is not currently sending debt letters through this platform. Do not enter a reference number, identity document, bank detail or payment detail here." },
    ], action: ["Understand your options", "understanding-your-debt"] },
    "understanding-your-debt": { title: "Understanding your debt", lead: "Clear information helps you make an informed next step.", sections: [
      { title: "Identify the obligation", body: "Check who the original creditor is, what the balance represents and whether you recognize the account. Keep copies of correspondence and avoid sharing personal details through unverified channels." },
      { title: "Check your rights", body: uk ? "Rules depend on the type of debt and where in the UK you live. Independent advisers can help you understand priority debts and available options." : "Federal and state rules may affect notices, disputes, contact practices and time limits. The CFPB and FTC publish consumer guidance." },
      { title: "Review your budget", body: "Essential living costs and priority obligations come first. A realistic budget can help you understand whether any amount is available after those costs." },
    ], action: ["Check your affordability", "affordability-checker"] },
    "repayment-options": { title: "Repayment options", lead: "Any arrangement should reflect what you can sustainably afford.", sections: [
      { title: "Explore before committing", body: "A one-time payment or recurring arrangement may be an option with an authorized provider. Confirm the debt and terms in writing before agreeing to anything." },
      { title: "Start with essentials", body: "Do not reduce essential housing, utilities, food or other priority costs to make a proposed repayment. If your budget is negative, independent advice may help you assess alternatives." },
      { title: "No live arrangements", body: "This demonstration cannot create, amend or accept a real repayment plan. The payment interface is illustrative only." },
    ], action: ["Review your budget", "affordability-checker"] },
    "financial-difficulties": { title: "Financial difficulties", lead: "You deserve clear information and support without pressure.", sections: [
      { title: "Focus on essentials", body: "Start with housing, food, energy, healthcare and other essential needs. If you cannot meet priority payments, seek independent advice promptly." },
      { title: "Ask for help", body: uk ? "StepChange, National Debtline, MoneyHelper and Citizens Advice offer independent UK resources." : "The CFPB, FTC and NFCC provide US consumer information and counseling resources." },
      { title: "Your budget can change", body: "Income and costs can change. Any future repayment discussion should account for those changes and leave room for reasonable contingencies." },
    ], action: ["See independent support", "help-and-support"] },
    "dispute-a-debt": { title: "Dispute a debt", lead: "If a balance is unfamiliar or incorrect, seek written information before acting.", sections: [
      { title: "Record what concerns you", body: "Keep the correspondence, note the reference and the reason you believe the information may be wrong. Do not send sensitive documents to this demonstration site." },
      { title: "Use verified channels", body: uk ? "Contact the organization through independently verified details and consider speaking with an independent debt adviser about your options." : "Review the validation notice and the CFPB's guidance about disputing a debt. Time limits can matter, so seek qualified help when needed." },
      { title: "No dispute submissions here", body: "IPO Group does not accept or process real debt disputes through this website at this stage." },
    ], action: ["View consumer resources", "help-and-support"] },
    "help-and-support": { title: "Help & support", lead: "Find practical guidance, independent resources and clear answers.", sections: [
      { title: "Financial support", body: "If you are worried about money, independent organizations can help you understand your rights and options. Their links are below; IPO Group is not affiliated with or endorsed by them." },
      { title: "Explore the site", body: "Use the free affordability checker to understand a monthly budget, read about debt verification, or browse common questions. No registration is required." },
    ], action: ["Start the affordability checker", "affordability-checker"] },
    "frequently-asked-questions": { title: "Frequently asked questions", lead: "Straightforward answers about this demonstration and financial tools.", sections: [] },
    "for-businesses": { title: "For businesses", lead: "Proposed services built around responsible customer outcomes.", sections: [
      { title: "Responsible debt recovery", body: "A proposed approach focused on respectful communication, verified information and sustainable outcomes. This service is not operational." },
      { title: "Portfolio servicing", body: "Proposed portfolio administration, customer communication and clear reporting. No client portfolios are accepted through this site." },
      { title: "Affordability assessments", body: "Proposed budgeting workflows designed to reflect essential expenditure and changing circumstances. The current public calculator is indicative only." },
      { title: "Repayment management", body: "Proposed arrangement and payment administration subject to permissions, controls and approved infrastructure. No transactions are available." },
    ] },
    "contact": { title: "Contact", lead: "This is a demonstration website and does not provide operational account support.", sections: [
      { title: "Before you contact us", body: "Do not send account references, identity documents, payment details or sensitive financial information to this site. No contact form or customer service channel for debt cases is active." },
      { title: "Independent assistance", body: "For an existing debt concern, use verified details for the organization that contacted you or consult the independent resources listed here." },
    ], action: ["Find support resources", "help-and-support"] },
    "complaints": { title: "Complaints", lead: "Operational complaints handling has not yet launched.", sections: [
      { title: "Current scope", body: "IPO Group does not currently service customer accounts or collect payments through this website. Do not submit personal debt details here." },
      { title: "Future process", body: "A formal complaint route, response times, escalation rights and regulator information will be published after legal and operational review. This page is provisional." },
    ] },
    "privacy-policy": { title: "Privacy policy", lead: "A privacy-by-design demonstration, pending professional review.", sections: [
      { title: "Affordability entries", body: "The calculator processes the numbers you enter in your browser memory only. This site does not send, store or log those entries and does not use them for account or collection decisions." },
      { title: "Website operations", body: "Hosting infrastructure may process standard technical request information needed to serve and protect the website. No real customer account or payment data is accepted by this demonstration." },
      { title: "Before operational launch", body: "A complete controller notice, retention schedule, lawful-basis assessment, rights process and cross-border transfer review will require professional approval. This provisional page is not a substitute for that notice." },
    ] },
    "cookie-policy": { title: "Cookie policy", lead: "The demonstration does not use analytics or advertising cookies.", sections: [
      { title: "Current site", body: "The affordability checker does not use local storage or cookies to save your inputs. Hosting and security services may use strictly necessary technical mechanisms. We do not run a tracking or marketing cookie program here." },
      { title: "Future changes", body: "Any future optional cookies will require a reviewed notice and appropriate choice controls before being introduced." },
    ] },
    "terms-of-use": { title: "Terms of use", lead: "Use this site as an educational demonstration, not an operational account or payment channel.", sections: [
      { title: "No financial agreement", body: "Calculator results are indicative estimates. They do not create a repayment plan, payment obligation, formal affordability decision or personalized financial advice." },
      { title: "Demonstration features", body: "Account balances, histories and correspondence are fictional. No account lookup, dispute submission, collection activity or payment processing is available." },
      { title: "Provisional terms", body: "These terms require legal review before any operational service launches. Applicable consumer rights are not limited by this demonstration text." },
    ] },
    "accessibility": { title: "Accessibility", lead: "We aim to make the site understandable and usable across devices.", sections: [
      { title: "Current approach", body: "The website uses semantic headings, visible focus states, labelled controls, keyboard-operable navigation and a responsive layout. The calculator can be completed without an account." },
      { title: "Ongoing work", body: "Formal accessibility auditing, assistive-technology testing and a reviewed support channel remain to be completed before an operational launch." },
    ] },
  };
  return pages[slug] ?? null;
}
