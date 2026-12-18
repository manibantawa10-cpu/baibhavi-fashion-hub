import { mergeContent, type Content } from "../../lib/content";

const socialLinks = [
  { key: "facebook", label: "Facebook" },
  { key: "instagram", label: "Instagram" },
  { key: "tiktok", label: "TikTok" },
] as const;

type Platform = (typeof socialLinks)[number]["key"];

function SocialIcon({ platform }: { platform: Platform }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      {platform === "facebook" && (
        <path d="M14 21v-8h2.8l.4-3H14V8c0-.9.3-1.5 1.6-1.5h1.8V3.8c-.3 0-1.4-.2-2.6-.2-2.7 0-4.6 1.7-4.6 4.7V10H7.5v3h2.7v8H14Z" />
      )}
      {platform === "instagram" && (
        <g fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </g>
      )}
      {platform === "tiktok" && (
        <path d="M16.6 3c.3 2.5 1.7 4 4.4 4.2v3.2a8.6 8.6 0 0 1-4.4-1.4v6.2c0 3.7-2.7 6.3-6.2 6.3a6.1 6.1 0 0 1 0-12.2c.4 0 .8 0 1.2.1v3.3a3 3 0 1 0 1.7 2.7V3h3.3Z" />
      )}
    </svg>
  );
}

export default function Footer({ content: suppliedContent }: { content?: Content }) {
  const content = mergeContent(suppliedContent);
  const activeLinks = socialLinks.filter(({ key }) => /^https?:\/\//i.test(content[key].trim()));

  return (
    <footer className="bfh-footer">
      <div className="bfh-footer-grid">
        <section className="bfh-footer-brand">
          <img src={content.logo || "/images/logo.svg"} alt="Baibhavi Fashion Hub" loading="lazy" />
          <h3>Baibhavi Fashion Hub</h3>
          <p>{content.footerText}</p>
          {activeLinks.length > 0 && (
            <div className="bfh-social-links" aria-label="Follow us">
              {activeLinks.map(({ key, label }) => (
                <a key={key} href={content[key].trim()} target="_blank" rel="noopener noreferrer" aria-label={`Follow us on ${label}`} title={label}>
                  <SocialIcon platform={key} />
                </a>
              ))}
            </div>
          )}
        </section>
        <section>
          <h3>Quick links</h3>
          <a href="/">Home</a>
          <a href="/#categories">Categories</a>
          <a href="/#shop">New arrivals</a>
          <a href="/info/about">About us</a>
        </section>
        <section>
          <h3>Customer care</h3>
          <a href="/account">My account</a>
          <a href="/info/delivery">Delivery &amp; returns</a>
          <a href="/info/faq">FAQs</a>
          <a href="/info/privacy">Privacy policy</a>
          {content.footerDelivery && <p>{content.footerDelivery}</p>}
          {content.footerReturns && <p>{content.footerReturns}</p>}
        </section>
        <section>
          <h3>Contact us</h3>
          {content.shopAddress && <p>{content.shopAddress}</p>}
          {content.phone && <a href={`tel:${content.phone}`}>{content.phone}</a>}
          {content.email && <a href={`mailto:${content.email}`}>{content.email}</a>}
          {content.hours && <p>{content.hours}</p>}
          {/^https:\/\//.test(content.directionsUrl) && <a href={content.directionsUrl} target="_blank" rel="noopener noreferrer">Get directions ↗</a>}
        </section>
      </div>
      <div className="bfh-footer-bottom">
        <span>© {new Date().getFullYear()} Baibhavi Fashion Hub. All rights reserved.</span>
        <span>Cash on Delivery</span>
      </div>
    </footer>
  );
}
