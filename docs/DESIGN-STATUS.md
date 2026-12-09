# Frontend-first implementation

## Visual polish — December 2026

- Locally hosted Inter body text and Manrope headings; font licenses included in `public/fonts`.
- Darker teal primary buttons for readable white text and clearer focus states.
- Consistent card styling, stock badges, and more readable mobile inputs.
- Responsive single-item service/product layouts for a small real catalog.
- Published products remain visible on the homepage even when no featured flag has been selected.
- Footer navigation uses published services and actual product categories, avoiding links to unpublished service detail pages.
- Removed the repeated footer booking pitch and duplicated homepage benefit tiles; kept the main booking CTA and useful footer information.
- Booking, checkout, notification and inventory behaviour are unchanged by this styling pass.
- Mobile contact actions and inner-page review are covered in `docs/PART-2-REVIEW.md`.

## Agreed direction

- Keep JavaScript, Next.js App Router, GSAP and the existing navy/teal design.
- Finish and review the public website design before extending the backend.
- Use separate pages for services, service details, shopping, product details, booking and checkout.
- Do not invent business contact information, service coverage, team identities, ratings, warranties or policies.

## Current design pass

- Home: HVAC-focused photographic hero, introduction, three service-category cards, direct-contact/enquiry panel, service-approach section, home/business coverage, four featured parts, booking steps and final CTA. Full catalogs, detailed booking and FAQs retain separate screens.
- Layout reference: bestairservices.com. Airwell uses original text and existing local assets; no reference-company contact information, client logos, reviews, credentials, emergency promises or locations were copied.
- Footer: booking/shop actions, company summary, navigation, service and spare-part links, contact guidance, customer support information and policy navigation.
- Animation: GSAP screen entrances across public routes, photographic and text hero entrances, scroll reveals and staggered cards; reduced-motion preferences respected.
- Shared layout: always-visible header navigation, horizontal on desktop/tablet and compact wrapping rows on mobile; no oversized menu overlay. Linked detail-page breadcrumbs and FAQ footer link.
- About: approach/story section, three support-role cards and verified customer feedback. Full coverage information stays on Service Areas.
- Service details: duration/booking facts, inclusions/exclusions, booking process, service FAQs, related cards and closing CTA.
- Contact: selected-service summary, unavailable-service notice, next steps and coverage guidance.
- Product details: specifications, compatibility guidance, delivery/payment and warranty/return information panels.
- FAQ: service and shopping groups with topic navigation.
- Service areas: separate service-visit and delivery guidance.
- Cart/checkout/receipt: shared three-step order-progress component.
- Responsive styles for the new sections.

## Remaining design review

- Review the complete desktop and mobile layouts with the owner.
- Replace illustrative photography and populate product galleries with genuine product photos when supplied.
- The before/after project gallery has an empty state; add genuine, consented project photos and owner-approved descriptions before populating it.
- Confirm final copy, branding, contact information and policy text.
- Review populated cart, checkout, receipt and admin states before design sign-off. Receipt access remains protected; no fake public order page was added.

## Backend phase (after design sign-off)

Real MongoDB configuration, approved catalog/prices/stock, production bootstrap, shipping/tax rules, payment integrations, notifications, signed uploads, expanded admin workflows and live security/inventory tests. Do not run sample seeding against a production database.

No production deployment or external service integration is part of this frontend pass.
