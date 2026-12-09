"use client";

import { useState } from "react";
import { CalendarDays, ArrowRight, CheckCircle2 } from "lucide-react";
import { api } from "@/lib/client";
import { formatMoney } from "@/lib/commerce";
import Link from './SiteLink';
import { showDeliveryFeedback } from './DeliveryFeedback';

export default function BookingForm({
  services,
  selected = "",
  product = null,
  compact = false,
  preview = false,
  currency = "PKR",
  invalidSelection = false,
  invalidProductSelection = false,
  enabled = false,
  id = 'booking-form',
}) {
  // State controls the selected service, submit button and response message.
  const initialService = services.some((item) => item.slug === selected) ? selected : "";
  const [service, setService] = useState(initialService);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);
  const item = services.find((item) => item.slug === service);

  // Send form fields to the Next.js API. Only the API writes to MongoDB.
  async function handleSubmit(event) {
    event.preventDefault();
    if (pending || preview || !enabled) return;

    setError("");
    setPending(true);
    const buttonRect = event.nativeEvent.submitter?.getBoundingClientRect();
    const origin = buttonRect ? { x: buttonRect.left + buttonRect.width / 2, y: buttonRect.top + buttonRect.height / 2 } : null;
    try {
      const form = new FormData(event.currentTarget);
      const data = Object.fromEntries(form);
      // Checkboxes must be sent as booleans, not the browser's string "on".
      data.acceptPrivacy = form.get('acceptPrivacy') === 'on';
      const result = await api("/api/leads", { method: "POST", body: data });
      setSuccess(result);
      showDeliveryFeedback(product ? "Enquiry sent" : "Service request sent", "request", origin);
    } catch (error) {
      setError(error.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <div id={id} className={`booking-card ${compact ? "compact" : ""}`}>
      <div className="booking-heading">
        <span className="booking-icon"><CalendarDays size={24} /></span>
        <div>
          <h2>{product ? 'Ask about product compatibility' : 'Request a Service Visit'}</h2>
          <p>{product ? 'Share your AC model and our team will check this part.' : 'Our team will contact you to confirm.'}</p>
        </div>
      </div>

      {success ? (
        <div className="success-state" role="status">
          <CheckCircle2 size={36} />
          <h3>Request received</h3>
          <p>{success.message}</p>
          <small className="reference">{success.reference}</small>
          <button className="btn btn-outline" onClick={() => setSuccess(null)}>
            Make another request
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="form-stack">
          {invalidSelection && <p className="notice" role="status">That service is unavailable. Please choose a service below.</p>}
          {invalidProductSelection && <p className="notice" role="status">That product is unavailable. Please return to the product page and try again.</p>}
          {product ? <>
            <input type="hidden" name="productSlug" value={product.slug}/>
            <div className="booking-selection"><strong>{product.name}</strong><p>SKU: {product.sku}</p><small>We’ll attach the verified product and SKU details to your enquiry.</small></div>
          </> : <label>
            <span>Service Type <b>*</b></span>
            <select
              name="serviceSlug"
              value={service}
              onChange={(event) => setService(event.target.value)}
              required
            >
              <option value="">Select a service</option>
              {services.map((item) => (
                <option key={item.slug} value={item.slug}>{item.name}</option>
              ))}
            </select>
          </label>}

          {!compact && item && !product && (
            <div className="booking-selection" aria-live="polite">
              <strong>{item.name}</strong>
              <p>
              {item.priceMinor == null
                ? "Custom quotation"
                : `Estimated starting price: ${formatMoney(item.priceMinor, currency)}`}
              </p>
              <small>Final price and visit time are confirmed before work begins.</small>
            </div>
          )}
          <label>
            <span>Your Name <b>*</b></span>
            <input name="name" placeholder="Enter your full name" required maxLength={120} autoComplete="name" />
          </label>
          <label>
            <span>Phone Number <b>*</b></span>
            <input name="phone" type="tel" placeholder="Enter phone number" minLength={7} maxLength={25} required autoComplete="tel" />
          </label>
          {!product && <label>
            Preferred Date
            <input name="preferredDate" type="date" min={new Date().toISOString().slice(0, 10)} />
          </label>}

          {/* The full contact page shows these additional optional fields. */}
          {!compact && (
            <>
              <label>
                Email (optional)
                <input name="email" type="email" autoComplete="email" />
              </label>
              <label>
                Service address (optional)
                <input name="address" autoComplete="street-address" maxLength={500} />
              </label>
              <label>
                Describe your issue
                <textarea name="message" rows={4} maxLength={1500} placeholder={product ? 'Enter your AC model and any details from the existing part.' : 'Tell us about your AC or cooling system'} defaultValue={product ? `Please check compatibility for ${product.name} (SKU: ${product.sku}). My AC model is: ` : ''}/>
              </label>
            </>
          )}

          <label className="check-label">
            <input type="checkbox" name="acceptPrivacy" required/>
            <span>I have read the <Link href="/privacy-policy" target="_blank" rel="noopener noreferrer">privacy policy</Link> and agree to be contacted about this request.</span>
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          {preview && <p className="hint">Preview mode: connect MongoDB to enable bookings.</p>}
          {!preview && (!enabled || (!product && services.length === 0)) && <p className="notice" role="status">
            {!enabled
              ? 'Online service requests are currently unavailable. Please contact our team using the details on this page.'
              : 'No verified services are currently available. Please contact our team using the details on this page.'}
          </p>}

          <button className="btn btn-primary full" type="submit" disabled={pending || preview || !enabled || (!product && !services.length)}>
            {pending ? "Sending…" : product ? "Send Compatibility Enquiry" : "Book Service Now"} <ArrowRight size={18} />
          </button>
          <p className="form-note">{product ? 'No payment is required. We’ll contact you with compatibility guidance; no appointment is created by this enquiry.' : 'No payment required to send a request. Your visit is confirmed by our team.'}</p>
        </form>
      )}
    </div>
  );
}
