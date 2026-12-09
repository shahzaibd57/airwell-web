import { Users, BadgeCheck, Handshake } from 'lucide-react';

function Paragraphs({ text }) {
  // React escapes this text. Do not accept or render arbitrary HTML.
  return text.split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph}</p>);
}

export function CompanyStory({ story }) {
  if (!story) return null;
  return <section className="section story-section" data-page-reveal>
    <div className="container story-grid">
      <div><span className="eyebrow">Our story</span><h2>The business behind your cooling care.</h2></div>
      <div className="business-story"><Paragraphs text={story}/></div>
    </div>
  </section>;
}

export default function BusinessTrust({ content }) {
  if (!content.team && !content.qualifications.length && !content.partners.length) return null;

  return <section className="section container" data-page-reveal>
    <div className="section-heading"><div><span className="eyebrow">People & credentials</span><h2>Get to know our business.</h2></div></div>
    <div className="business-trust-grid">
      {content.team && <article className="panel business-team">
        <Users size={28} aria-hidden="true"/><h3>Meet our team</h3>
        <div className="business-story"><Paragraphs text={content.team}/></div>
      </article>}
      {content.qualifications.length > 0 && <article className="panel">
        <BadgeCheck size={28} aria-hidden="true"/><h3>Qualifications & certifications</h3>
        <ul>{content.qualifications.map(item => <li key={item}>{item}</li>)}</ul>
      </article>}
      {content.partners.length > 0 && <article className="panel">
        <Handshake size={28} aria-hidden="true"/><h3>Brand partnerships</h3>
        <ul>{content.partners.map(item => <li key={item}>{item}</li>)}</ul>
      </article>}
    </div>
  </section>;
}
