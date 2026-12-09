# Acceptance test checklist (run after installation)

Use a disposable Atlas/replica-set database, your own administrator credentials and sample customer data. Do not test stock races or cancellations on a production database. Unit tests do not replace live integration testing.

| Area | Steps / expected result |
|---|---|
| Install and build | `npm install`, `npm run check`, `npm test`, `npm run build` then `npm start` without build errors. |
| Preview | Without MongoDB URI, public homepage/catalog renders demo records. Booking, checkout and admin login are disabled. |
| Responsive UI | Inspect 1440, 1024, 768, 375px widths. No horizontal overflow; navigation stays visible and wraps cleanly; mobile quick actions, hero form labels and buttons remain usable; footer wraps. |
| Motion | Hero entrance and scroll reveals work without missing-target console warnings; enable reduced motion in browser/OS and verify content stays visible. |
| Admin authorization | Directly access `/admin` while signed out: redirect to login. GET `/api/admin/orders` signed out: 401. POST with mismatched Origin: 403. Incorrect password: 401; repeated attempts: 429. |
| Service publishing | Create draft → public listing/detail absent. Publish → list/detail appear. Select detail CTA → correct service preselected. Archive → slug 404, new bookings rejected. Confirm genuine service details before publishing. |
| Booking | Submit valid name/phone/service → 201 and reference; admin sees the record. Invalid phone/unknown or archived slug → 400/404. Advance status and save internal note; history retained. |
| Catalog | Search, category, brand and price-range filters; pagination, price sort and in-stock filter in the shop and `/api/products`. Publish a product, check automatic slug page; verify genuine specifications, price, stock, warranty and delivery details before launch. |
| Product details | Change gallery thumbnails, open/close image zoom, verify model/specification/warranty/delivery sections and test the compatibility enquiry carries the published product name and SKU into admin/email. |
| Cart | Add products, update qty, reload page and verify persistence. Change server price/stock in admin and validate cart; quote uses server values and rejects unavailable stock. |
| Checkout | Use guest details and COD. Verify order totals and snapshots, stock deduction and receipt. Confirm no customer contact/address in public receipt. Open receipt in incognito: 404. |
| Idempotency | Send the identical valid checkout body twice with the same UUID; same reference, one order, one stock decrement. Reuse UUID with changed data: 409. |
| Concurrency | Set test product stock to 1. Send two simultaneous checkout requests with different UUIDs for qty 1. Only one may succeed; stock must not be negative. |
| Cancellation | Cancel pending/confirmed test order; stock restored. Repeat cancel: 409 and no extra restoration. Shipped orders cannot be cancelled by this workflow. |
| Stock edit concurrency | Open product editor in two browsers, buy/edit stock in one, submit stale stock value in other: conflict; refresh before retrying. |
| Reviews | Draft or unverified reviews hidden; verified + published appear. Slider arrows cycle if more than one is present. |
| Settings | Update approved business data, areas and shipping; refresh public pages and check values. |
| Policy readiness | Try to approve a policy containing `[Business Name]`; save must fail. With existing placeholder policies, booking and checkout must remain unavailable. |
| SEO | Confirm each public page canonical uses the production `APP_URL`; Open Graph/Twitter image routes return PNG; sitemap and robots use the production domain. |
| Security and privacy | Confirm HttpOnly/SameSite cookies and secure cookies over deployed HTTPS; origin checks, rate limits, no credentials in client bundles; configure retention and backups. |

Local tests, source checks and production build have passed. The live acceptance steps above—especially booking/order creation, concurrency, cancellation, email delivery and real-device interaction—must still be run against a disposable production-like database before launch.
