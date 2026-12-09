import Link from '../SiteLink';
import { ArrowRight, CalendarDays, ShieldCheck, PackageCheck, Headphones, Snowflake, Wind, Settings, Building2 } from "lucide-react";
import Photo from "../Photo";

// HVAC-focused photographic landing banner with links to dedicated screens.
export default function Hero() {
  return (
    <>
      <section className="hero home-hero">
        <Photo
          className="hero-photo"
          src="/images/hero.jpg"
          alt="AC technician servicing an air conditioner in a modern home"
          priority
          sizes="100vw"
        />
        <div className="hero-shade"/>
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="hero-kicker" data-hero-reveal>Air conditioning · Maintenance · Spare parts</span>
            <h1 data-hero-reveal>Cooling care that keeps <em>your space running.</em></h1>
            <p data-hero-reveal>AC repair, installation and HVAC support for homes and businesses. Find practical solutions for your system, all in one place.</p>
            <div className="button-row" data-hero-reveal>
              <Link href="/contact" className="btn btn-primary"><CalendarDays size={19}/> Book a Service <ArrowRight size={17}/></Link>
              <Link href="/services" className="btn btn-light-outline">Explore Our Services <ArrowRight size={17}/></Link>
            </div>
            <div className="hero-trust" data-hero-reveal>
              <span><ShieldCheck /> AC Service Support</span>
              <span><PackageCheck /> Spare Parts</span>
              <span><Headphones /> Easy Booking</span>
            </div>
          </div>
        </div>
      </section>
      <div className="system-strip">
        <div className="container systems">
          <strong>Cooling solutions<br />for every space</strong>
          {[[Snowflake, 'Split AC'], [Wind, 'Indoor Units'], [Settings, 'Outdoor Units'], [Building2, 'Commercial']].map(([Icon, t]) => <span key={t}><Icon size={28}/>{t}</span>)}
        </div>
      </div>
    </>
  );
}
