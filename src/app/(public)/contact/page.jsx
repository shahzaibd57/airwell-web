import { listCatalog, getItem, getSettings } from '@/server/catalog';
import { PageBanner } from '@/components/Sections';
import BookingForm from '@/components/BookingForm';
import Photo from '@/components/Photo';
import { Phone, Mail, MapPin, Clock } from 'lucide-react';
import { getBusinessReadiness } from '@/lib/business';
import { pageMetadata } from '@/lib/seo';
export const metadata = pageMetadata('/contact', 'Contact & Booking', 'Contact Airwell with an air-conditioning service or spare-parts question.');

export default async function Contact({ searchParams }) {
  const [params, services, settings] = await Promise.all([searchParams, listCatalog('services', { limit: 60 }), getSettings()]);
  const selected = typeof params.service === 'string' ? params.service : '';
  const invalidSelection = Boolean(selected && !services.items.some(item => item.slug === selected));
  const productSlug = typeof params.product === 'string' ? params.product : '';
  const selectedProduct = productSlug ? await getItem('products', productSlug) : null;
  const invalidProductSelection = Boolean(productSlug && !selectedProduct);
  return <>
    <PageBanner
      label="Contact"
      title={selectedProduct ? 'Ask about spare-part compatibility' : 'Request an AC Service'}
      description={selectedProduct ? `Share your AC model so we can check ${selectedProduct.name} (SKU: ${selectedProduct.sku}) against it.` : 'Tell us what you need. We will contact you to confirm the service, quote and schedule.'}
    />
    <section className="section container contact-layout">
      <div>
        <span className="eyebrow">Get in touch</span>
        <h2>How can we help?</h2>
        <p>{selectedProduct ? 'Your product name and SKU are attached to this enquiry. Add your AC model and any identifying details from the part you are replacing.' : 'For AC repair, installation, maintenance or spare parts, select your service and submit an enquiry.'}</p>
        <Photo className="contact-consult-photo" src="/images/consult.jpg" alt="An AC technician discussing service options with a customer" sizes="(max-width: 680px) 100vw, 45vw"/>
        <div className="contact-lines">
          {settings.phone && <p><Phone /> <a href={`tel:${settings.phone}`}>{settings.phone}</a></p>}
          {settings.email && <p><Mail /> <a href={`mailto:${settings.email}`}>{settings.email}</a></p>}
          {settings.address && <p><MapPin />{settings.address}</p>}
          <p><Clock />{settings.hours}</p>
        </div>
        <div className="contact-support panel">
          <h3>What happens next?</h3>
          <ol className="next-steps">
            {selectedProduct ? <>
              <li><strong>Share your equipment model</strong><span>The enquiry already includes {selectedProduct.name} and SKU {selectedProduct.sku}.</span></li>
              <li><strong>We check compatibility</strong><span>Our team reviews the product details against the information you provide.</span></li>
              <li><strong>We contact you</strong><span>We’ll confirm the compatibility guidance and any next steps.</span></li>
            </> : <>
              <li><strong>Tell us what you need</strong><span>Choose a service and share your contact details.</span></li>
              <li><strong>Discuss your AC issue</strong><span>Our team confirms coverage, scope and a quotation.</span></li>
              <li><strong>Agree on a visit</strong><span>Arrange a suitable time before a technician attends.</span></li>
            </>}
          </ol>
        </div>
        <div className="contact-support">
          <h3>Service coverage</h3>
          {settings.areas.length ? <ul className="area-tags">{settings.areas.map(area => <li key={area}><MapPin size={14}/>{area}</li>)}</ul> : <p>Share your location so our team can confirm availability in your area.</p>}
          <p className="hint">A request is not a confirmed appointment. Please do not send payment or sensitive information through this form.</p>
        </div>
      </div>
      <BookingForm
        key={selected}
        services={services.items}
        selected={selected}
        product={selectedProduct}
        preview={services.preview}
        enabled={getBusinessReadiness(settings).bookingsReady}
        currency={settings.currency}
        invalidSelection={invalidSelection}
        invalidProductSelection={invalidProductSelection}
      />
    </section>
  </>;
}
