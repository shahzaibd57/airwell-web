import { PageBanner, AboutBlock, WhyChoose, FinalCTA, SectionHeading } from '@/components/Sections';
import { Wrench, MessagesSquare, PackageCheck } from 'lucide-react';
import { getSettings, getReviews } from '@/server/catalog';
import ReviewSlider from '@/components/ReviewSlider';
import Motion from '@/components/Motion';
import BusinessTrust, { CompanyStory } from '@/components/BusinessTrust';
import { getTrustContent } from '@/lib/trust-content';
import { pageMetadata } from '@/lib/seo';
export const metadata = pageMetadata('/about', 'About Us', 'Learn about Airwell air-conditioning services and spare parts.');

export default async function About() {
  const [settings, reviews] = await Promise.all([getSettings(), getReviews()]);
  const trustContent = getTrustContent(settings);
  return <Motion>
    <PageBanner
      label="About"
      title="Cooling care for every space"
      description="AC service and spare parts in one place."
    />
    <AboutBlock brand={settings.brand}/>
    {trustContent.story ? <CompanyStory story={trustContent.story}/> : <section className="section story-section">
      <div className="container story-grid">
        <div><span className="eyebrow">Our approach</span><h2>Practical cooling care. Clear communication.</h2></div>
        <div><p>Whether you need help with an AC fault, a new installation or a replacement part, {settings.brand} brings your next steps into one place.</p><p>Our aim is simple: understand your equipment, explain the recommended work and agree on the scope before a service visit. For spare parts, compatibility comes first.</p></div>
      </div>
    </section>}
    <BusinessTrust content={trustContent}/>
    <section className="section container">
      <SectionHeading label="How we support you" title="From your first question to the right next step" />
      <div className="support-grid">
        {[[MessagesSquare, 'Booking support', 'Share your issue, discuss availability and arrange the next step with our team.'], [Wrench, 'Technical assessment', 'Understand the condition of your cooling equipment and the recommended service scope.'], [PackageCheck, 'Parts guidance', 'Check model compatibility and part specifications before choosing a replacement.']].map(([Icon, title, text]) => <article className="support-card" key={title}><Icon size={30}/><h3>{title}</h3><p>{text}</p></article>)}
      </div>
    </section>
    <WhyChoose />
    {reviews.length > 0 && <div className="section container"><ReviewSlider reviews={reviews}/></div>}
    <FinalCTA />
  </Motion>;
}
