import Image from "next/image";
import { ContactPanel } from "@/components/ui/contact-panel";
import { PageStructuredData } from "@/components/seo/page-structured-data";
import { buildMetadata } from "@/lib/metadata";
import { getSiteSettings } from "@/lib/data";
import { ArrowUpRight, Mail, MessageCircle, Phone } from "lucide-react";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";

const pageTitle = "Contact Voquarn Code | Project Quotes and Software Demos";
const pageDescription =
  "Request a software demo, ask for a project quote or book a meeting with Voquarn Code in Bahawalnagar, Pakistan.";
const pageKeywords = [
  "hire web development agency Pakistan",
  "hire Next.js developer Pakistan",
  "get website development quote",
  "hire mobile app developers",
  "SaaS development consultation",
  "AI automation consultation Pakistan",
  "web development company Bahawalnagar contact",
  "software house Punjab Pakistan",
];

export const metadata = buildMetadata(
  pageTitle,
  pageDescription,
  "/contact",
  {
    keywords: pageKeywords,
  },
);

// Regenerated hourly so admin edits to site settings (email, phone, WhatsApp)
// reach the live page without a redeploy.
export const revalidate = 3600;

export default async function ContactPage() {
  const site = await getSiteSettings();

  const contactLinks = [
    { label: "Email us", value: site.email, href: `mailto:${site.email}`, icon: Mail },
    { label: "Call the studio", value: site.phone, href: `tel:${site.phone.replace(/\s+/g, "")}`, icon: Phone },
  ];

  return (
    <div className="n-wrap contact-page">
      <PageStructuredData
        path="/contact"
        name={pageTitle}
        description={pageDescription}
        type="ContactPage"
        keywords={pageKeywords}
      />

      <div className="contact-intro">
        <span className="contact-kicker">VOQUARN CODE / CONTACT</span>
        <p>Let’s build something worth using.</p>
      </div>

      <div className="contact-shell">
        <div className="contact-story">
          <div className="contact-story-top">
            <Image src="/voquarn-mark.png" alt="" width={42} height={42} className="contact-story-mark" />
            <span className="contact-story-count">01 / LET’S TALK</span>
          </div>

          <div className="contact-story-main">
            <span className="contact-kicker">FROM FIRST IDEA TO FINAL BUILD</span>
            <h1>Every project<br /><em>starts with a plan.</em></h1>
            <p>Tell us what you’re building. We’ll help map the next step.</p>
          </div>

          <div className="contact-direct">
            <p>Prefer a direct conversation?</p>
            <div className="contact-direct-links">
              {contactLinks.map(({ label, value, href, icon: Icon }) => (
                <a key={label} href={href}>
                  <Icon size={16} aria-hidden="true" />
                  <span><small>{label}</small><strong>{value}</strong></span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              ))}
              <WhatsAppLink href={`https://wa.me/${site.whatsapp}`}>
                <MessageCircle size={16} aria-hidden="true" />
                <span><small>Message us</small><strong>WhatsApp</strong></span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </WhatsAppLink>
            </div>
          </div>

          <div className="contact-story-bottom">
            <div className="contact-story-meta">
              <span>{site.location}</span>
              <span>Pakistan · Worldwide</span>
            </div>
          </div>
        </div>

        <section className="contact-form-panel" aria-labelledby="contact-form-heading">
          <span id="inquiry" className="sr-only" />
          <span id="meeting" className="sr-only" />
          <ContactPanel />
        </section>
      </div>
    </div>
  );
}
