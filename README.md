> **JavaScript-only edition:** Start with `START-HERE.md` for simple setup and a code walkthrough. No TypeScript source or TypeScript dependency.

# Airwell — AC Service & Spare Parts

A full-stack Next.js App Router implementation based on the supplied Airwell homepage mockup. The public UI follows the reference's navy/teal palette, full-width photographic hero with a quick booking form, company introduction, service grid, product catalog, booking process, coverage, verified-review slider, FAQs and footer. Branding, contact details, prices, stock and service areas are **sample or unconfirmed** until configured by the business owner.

## 1. Technology stack

- Next.js 16 App Router, React 19, JavaScript/JSX, Tailwind CSS 4 and custom responsive CSS.
- GSAP 3, `@gsap/react` and ScrollTrigger: hero entrance, section reveals and staggered cards; cleanup on unmount; respects `prefers-reduced-motion`.
- MongoDB Atlas (or local replica set), Mongoose, Zod validation and Next.js Route Handlers.
- Zustand persistent cart, Lucide icons, local Next.js image optimization.
- Administrator authentication: bcrypt password hashes, signed JOSE JWTs, HttpOnly SameSite cookies, database role/version checks. This is a custom single-role authentication implementation, not Auth.js.

## 2. Start the website (Windows or macOS/Linux)

Requirements: **Node.js 20.9+** (Node 22 LTS recommended), npm, and MongoDB Atlas or a MongoDB replica set for checkout transactions. Extract the ZIP. Open the extracted `airwell-javascript` folder in VS Code. In its terminal run:

```bash
npm install
npm run dev
```

Visit http://localhost:3000. Without a MongoDB URI the public catalog is a read-only preview. Booking, checkout and admin login are disabled; the website does not pretend to save data.

For a real database, stop the server and copy the environment file:

PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Command Prompt:

```cmd
copy .env.example .env.local
```

macOS/Linux:

```bash
cp .env.example .env.local
```

Create a MongoDB Atlas project/database deployment, configure its network access and a database user, and copy the application connection string. Put that string in `MONGODB_URI` in `.env.local` (URL-encode special characters in the database user's password). Use a development database, not an existing live customer database. A replica set is required for MongoDB transactions; Atlas supports them. A standalone local MongoDB server does not support this checkout implementation.

Generate a random authentication secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Edit `.env.local`:

```env
MONGODB_URI=your_actual_mongodb_connection_string
APP_URL=http://localhost:3000
AUTH_SECRET=your_generated_secret
ADMIN_EMAIL=your_admin_email@example.com
ADMIN_PASSWORD=your_own_strong_password
TRUST_PROXY=false
```

Use a strong admin password at least 12 characters and no more than 72 UTF-8 bytes. There is no default password or public admin registration. Do not publish `.env.local`.

Then run:

```bash
npm run seed
npm run dev
```

- Public site: http://localhost:3000
- Admin login: http://localhost:3000/admin/login
- Admin dashboard: http://localhost:3000/admin

`npm run seed` initializes database indexes, adds six demo services, six demo products, categories, sample settings, and an administrator if the email does not already exist. Seeded catalog entries are demonstration content and must be replaced or reviewed before launch. The seed preserves existing documents and does not overwrite an existing administrator's password. Set new credentials before the first seed. For an existing administrator, use an authorized database administration procedure to update the bcrypt hash and increment `authVersion` (no public password reset is provided).

Run `npm run readiness` before launch for a sanitized, read-only configuration and catalog-readiness report. It does not print secrets or write application records; a non-zero exit code means launch blockers remain.

## 3. Folder structure

```text
airwell-javascript/
├── public/images/                 # Local photography, product assets and provenance
├── docs/                          # Original design reference and implementation notes
├── scripts/
│   ├── seed.mjs                   # Idempotent catalog and admin database seed
│   └── check-source.mjs           # JavaScript and JSX checks
├── tests/commerce.test.mjs        # Pure business-logic unit tests
├── src/
│   ├── app/
│   │   ├── (public)/              # Public layout, navigation and footer
│   │   │   ├── page.jsx           # Homepage
│   │   │   ├── about/page.jsx
│   │   │   ├── services/page.jsx
│   │   │   ├── services/[slug]/page.jsx
│   │   │   ├── products/page.jsx
│   │   │   ├── products/[slug]/page.jsx
│   │   │   ├── contact/page.jsx
│   │   │   ├── service-areas/page.jsx
│   │   │   ├── faq/page.jsx
│   │   │   ├── cart/page.jsx
│   │   │   ├── checkout/page.jsx
│   │   │   ├── order-success/[reference]/page.jsx
│   │   │   └── [individual policy pages]
│   │   ├── admin/
│   │   │   ├── login/page.jsx
│   │   │   └── (protected)/       # Authenticated management UI
│   │   ├── api/                   # REST-style route handlers
│   │   ├── globals.css            # Responsive design tokens and components
│   │   ├── layout.jsx
│   │   ├── error.jsx, not-found.jsx
│   │   ├── robots.js, sitemap.js
│   ├── components/                # Header, booking, cards, GSAP, reviews, admin, etc.
│   ├── lib/                       # DB, auth, validation, HTTP, sample catalog, math
│   ├── models/                    # One Mongoose model per file
│   ├── server/                    # Catalog, order transactions and admin services
│   └── store/cart.js              # Persistent client-side cart (no customer PII)
├── .env.example
├── jsconfig.json                  # @/ path alias
├── next.config.mjs
├── postcss.config.mjs
└── package.json
```

JavaScript/JSX was chosen for straightforward customization. `@/` aliases resolve to `src/`. There is no Express server: Next.js handles the backend via Node.js Route Handlers.

## 4. Public features

- Responsive homepage with sticky navigation, photo hero, quick booking form, company introduction, service categories, spare parts, booking steps, coverage illustration, reviews, FAQ accordion and CTA.
- Search/filter/sort/paginate published services and products. Product browsing supports brand, PKR price range, category and stock filters; dynamic slug detail routes automatically resolve newly published records.
- Service detail CTA preselects the service on the enquiry form. Product compatibility enquiries carry the published product name and SKU. Requests return a reference and are visible in the admin portal; they are not confirmed appointments.
- Product pages support image galleries and zoom, plus editable model/specification, compatibility, product warranty/return and delivery details. Persistent cart; add, remove, change quantity. Server validates current price and stock.
- Guest cash-on-delivery checkout with delivery details and policy acceptance. Order reference and short-lived signed HttpOnly receipt cookie; receipt does not expose customer contact or address publicly.
- No invented customer testimonials. A review must be verified and published by the administrator before it appears. Review arrows operate when more than one review is available. The map illustration does not imply confirmed service coverage.

## 5. Administrator workflow

1. Sign in using the admin account you created when seeding.
2. Open **Settings** and enter the approved business name, public phone, email, address, opening hours, service areas and shipping cost.
3. Manage **Services** and **Spare parts**: add, edit, publish, draft or archive records. Publish only after checking genuine names, descriptions, prices, stock, specifications, compatibility and policy details. Product editors include additional gallery images and product-specific technical/purchase information. Image fields accept a local path such as `/images/repair.jpg` or an HTTPS image URL. Slugs/SKUs cannot change after creation. Archiving preserves historical references.
4. Manage **Categories**. An in-use category cannot be deleted or renamed. Enter the category name consistently on catalog records.
5. In **Bookings**, view customer details and add internal notes. Statuses: new → contacted → scheduled → in-progress → completed; cancellation allowed before completion.
6. In **Orders**, view line items and delivery information. Statuses: pending → confirmed → processing → shipped → delivered. Cancellation before shipment restores stock exactly once in a transaction. Mark delivered only after the COD payment is collected; this updates payment status to paid.
7. Publish only reviews supplied and verified by the business. Audit log records privileged changes; dashboard shows database totals.

Prices are stored as integer minor units: PKR 2,500 = `250000`. Do not enter `2500` unless you mean PKR 25. The catalog currently uses PKR only, and the flat shipping amount is configured in settings. The demo warning remains visible until disabled in settings.

## 6. API contract

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/services`, `/api/products` | Published catalog; `q`, `category`, `featured`, `page`, `limit`, `sort`, product `stock`, `brand`, `minPrice`, `maxPrice` filters |
| GET | `/api/services/[slug]`, `/api/products/[slug]` | Published detail |
| POST | `/api/leads` | Validated service booking request |
| POST | `/api/cart/validate` | Authoritative server cart quote |
| POST | `/api/checkout` | Idempotent COD order creation and atomic stock deduction |
| GET | `/api/orders/[reference]` | Receipt-cookie or admin-protected order summary |
| POST | `/api/auth/login` | Admin authentication |
| POST | `/api/auth/logout` | Clear session cookie |
| GET | `/api/admin/dashboard` | Database dashboard totals |
| GET/POST | `/api/admin/[entity]` | Authorized lists and creates where supported |
| PATCH/DELETE | `/api/admin/[entity]/[id]` | Authorized updates, status transitions, archive/delete |

Admin entities: `services`, `products`, `categories`, `reviews`, `settings`, `leads`, `orders`, `audit`. Not every operation is allowed on every entity (audit is read-only, orders/bookings are created publicly, settings update only). All mutation routes require a matching browser `Origin`. Tests using cURL or Postman must set `Origin: http://localhost:3000` and `Content-Type: application/json` when sending JSON. Set `APP_URL` to the deployed origin in production.

Example booking payload:

```json
{
  "serviceSlug": "ac-repair",
  "name": "Test Customer",
  "phone": "03001234567",
  "preferredDate": "",
  "message": "Test booking request"
}
```

Errors use `{ "error": { "code": "...", "message": "...", "fieldErrors": {} } }`. Field errors appear only for validation failures. Server ignores client-supplied product prices. Transactions prevent overselling and double restoration. The checkout client keeps an idempotency key for the same submission attempt in session storage; the server also compares a request hash. Use HTTPS outside localhost.

## 7. Images and animation

`public/images/` contains the service/product photography. `src/app/airwell-favicon-hd.png` is the site icon; generated branded Open Graph/Twitter cards live in the app metadata routes. `public/images/ASSETS.txt` documents the photography provenance and dimensions. The hero is an independently generated 1672×941 photograph. The smaller service and product images are crops from generated design references, resized for the layout; **they are not original/native HD photographs** and upscaling cannot recreate lost detail. They are illustrative, not verified images of the client's employees or products. Replace them with actual licensed, native-resolution images before launch. The supplied visual reference is also included under `docs/design-reference.png`.

GSAP code is in `src/components/Motion.jsx`. Change hero timing, section reveal duration and ScrollTrigger start positions there. CSS design tokens are at the beginning of `src/app/globals.css`. Images can be changed by replacing local files or updating catalog image URLs in admin. Fonts are bundled locally; catalog images may also use configured HTTPS URLs.

## 8. Checks and testing

```bash
npm run check
npm test
npm run build
npm start
```

Unit tests and source checks cover validation, account changes, email configuration, cart/checkout calculations, business readiness and shop fields. A successful Next.js production build verifies compilation, not production readiness. The database acceptance steps, stock-concurrency requests, email delivery and real-device checks still need to be performed against the final production-like environment.

Follow `docs/ACCEPTANCE.md` for real database, browser, security and concurrency checks. Test against a development database before accepting real orders.

## 9. Production configuration and deliberate scope choices

- Confirm the business name/logo, physical contact details, coverage, prices, actual stock, tax, shipping, warranties, reviews, policies, and permitted marketing claims. The mockup included unverified contact/brand/emergency claims; these are not used as client facts. The default Airwell name is a proposed brand identity.
- Policy drafts must be replaced with owner-approved text. Policy readiness now rejects bracketed placeholders and keeps public policy drafts hidden; do not collect live customer data until policies and retention/access controls are approved.
- COD is the only implemented payment method. No online gateway or webhook is simulated. Add the approved merchant provider, signature verification, refunds, payment reservation/expiry lifecycle and applicable tax calculations before enabling online payments. Current totals include product subtotal plus flat shipping; tax rules are not supplied.
- Booking enquiries are saved in MongoDB and shown in the admin portal. Resend email queueing is implemented, but production sending-domain verification and scheduled retries are operational setup tasks; SMS/WhatsApp are not integrated. Cloudinary uploads are not included; use approved local files or trusted HTTPS image URLs. Advanced assignment/export and external map integrations are not implemented. Audit events for ordinary admin CRUD are separate DB writes; order status/audit are transactional.
- Configure production `APP_URL`, HTTPS, strong secrets, backups, restricted MongoDB network access, trusted reverse-proxy handling, logging/monitoring and appropriate privacy controls. Rate limiting uses MongoDB fixed windows. Without `TRUST_PROXY=true`, public requests share a conservative bucket; set it only behind a trusted proxy that sanitizes forwarded IP headers. Add edge/WAF abuse protection for high traffic.
- Canonical URLs use `APP_URL`; branded Open Graph/Twitter cards are generated. Replace the local `APP_URL` with the verified production origin before deployment. The sitemap includes up to 24,000 published services and 24,000 products; larger catalogs need split sitemaps. Add approved `LocalBusiness`/`Product` structured data only after the underlying business and catalog facts are confirmed.
- This project implements only one administrator role; no public customer account, password reset, multi-staff permissions or live payment is provided. Session tokens expire after eight hours; the admin database role/version is checked on every privileged handler. A signed receipt cookie grants access to the most recent checkout for 24 hours. Production audit, PII retention and deletion procedures still require owner decisions.
- Next.js docs: https://nextjs.org/docs/app/getting-started/route-handlers ; GSAP ScrollTrigger: https://gsap.com/docs/v3/Plugins/ScrollTrigger/ .

### Before/after project gallery

`/projects` shows a neutral empty state until genuine project photos are approved. To add an entry, place both permitted photographs under `public/images/`, then add an object to `projectGallery` in `src/lib/project-gallery.js` with `title`, `description` (optional), `approved: true`, `beforeImage`, `beforeAlt`, `afterImage` and `afterAlt`. Image paths must start with `/images/` and use JPG, PNG or WebP. Entries are maintained in code, not the admin dashboard. Obtain customer consent and verify the images and descriptions before publishing.
