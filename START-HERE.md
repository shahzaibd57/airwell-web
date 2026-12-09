# Airwell — Start here (JavaScript version)

This project uses plain JavaScript (`.js`, `.jsx`, `.mjs`) and the Next.js App Router. No TypeScript files, compiler, dependency, or configuration. The design and functionality are preserved from the earlier Airwell project, with the homepage split into sections and a separate file for each MongoDB model.

## Step 1 — Open the website

Install Node.js 22 LTS. Extract the ZIP and open the `airwell-javascript` folder in VS Code. Open Terminal (Ctrl + `), then run:

```bash
npm install
npm run dev
```

Visit http://localhost:3000. Without a database, the design and demo catalog are visible. Booking, checkout and admin login require a real MongoDB connection.

## Step 2 — Connect MongoDB

In the VS Code PowerShell terminal, run:

```powershell
Copy-Item .env.example .env.local
```

Open `.env.local`. Paste your real MongoDB Atlas connection string into `MONGODB_URI`. Atlas supports the replica-set transactions required for the shop's stock updates. Keep the default `APP_URL` for local development.

Generate a private authentication secret with this terminal command:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Copy its output into `AUTH_SECRET`. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` yourself (12 or more characters, at most 72 bytes). Do not commit or share this file. Then stop the development server with Ctrl+C and run:

```bash
npm run seed
npm run dev
```

Visit http://localhost:3000/admin/login and use the credentials you set. The seed creates demo services, products, settings and your admin account. The seed does not overwrite existing records.

## Step 3 — Which file should I open?

| What you want to change | File |
| --- | --- |
| Homepage section order | `src/app/(public)/page.jsx` |
| Hero heading and photo | `src/components/home/Hero.jsx` |
| Featured services | `src/components/home/FeaturedServices.jsx` |
| Featured products | `src/components/home/FeaturedProducts.jsx` |
| About, benefits, FAQs and final CTA | `src/components/Sections.jsx` |
| Navigation | `src/components/Header.jsx` |
| Footer | `src/components/Footer.jsx` |
| Booking form | `src/components/BookingForm.jsx` |
| Colors, layout, mobile styling | `src/app/globals.css` |
| GSAP animations | `src/components/Motion.jsx` |
| Photos | `public/images/` |
| Demo services and products | `src/lib/catalog.js` |
| Database connection | `src/lib/db.js` |
| Database schemas | `src/models/Service.js`, `Product.js`, `Lead.js`, `Order.js`, `User.js` and others |
| Booking backend | `src/app/api/leads/route.js` |
| Admin login backend | `src/app/api/auth/login/route.js` |
| Checkout backend | `src/app/api/checkout/route.js`, `src/server/orders.js` |
| Admin resource management | `src/server/admin.js`, `src/components/AdminResource.jsx` |

## Step 4 — Learn how the folders work

`app` contains pages and server API routes. `page.jsx` displays a page. `route.js` handles HTTP requests. `(public)` is a route group: it does not appear in the URL. `[slug]` is a dynamic URL parameter, for example `/services/ac-repair`. The alias `@/` points to `src/` (configured in `jsconfig.json`).

`components` contains reusable React UI. `models` contains one file per database collection. `server` contains server-side business rules, `lib` contains shared utilities, and `store` holds the shopping cart state. The browser must never directly connect to MongoDB or read private secrets.

## Step 5 — Understand booking before other features

1. Open `BookingForm.jsx`. `useState` tracks the form status and selected service.
2. The `handleSubmit` function reads the form and sends a POST to `/api/leads` using `api()` from `src/lib/client.js`.
3. Open `src/app/api/leads/route.js`. Its POST handler checks the request, validates the form with Zod and looks up the selected published service.
4. It saves a booking using the `Lead` model and returns a reference.
5. In the admin Bookings screen, the administrator can see service and product-compatibility enquiries and update their status. A request does not confirm an appointment automatically.

The same pattern is used for login, catalog and checkout: UI → API → server logic → database → response. The server verifies cart stock and prices and uses a MongoDB transaction to avoid overselling. Do not remove these checks just to make the code shorter.

## Step 6 — Understand GSAP

Open `src/components/Motion.jsx`. The homepage is wrapped in `<Motion>`. Elements marked `data-hero-reveal` animate on page load, `data-reveal` animate when scrolled into view, and `data-stagger` animates groups of children. The component uses GSAP ScrollTrigger and respects reduced-motion settings.

## Step 7 — Test before deployment

```bash
npm test
npm run check
npm run build
```

See `README.md` for API details, feature limitations and deployment instructions. See `docs/ACCEPTANCE.md` for manual database, security and device checks. Unit tests and `npm run check` run locally; a production build does not replace live MongoDB, email-provider, concurrency or device testing.

Run `npm run readiness` for a read-only launch-blocker report. Existing published products remain visible; check all catalog details before launch. Placeholder policies block booking and checkout even if their saved enable switches are on. Have an authorized administrator turn those switches off until genuine policies are approved.

The included service/product images are illustrative assets; some are upscaled crops, not original full-HD photos. All prices, stock, business information, policy text, service/delivery areas and branding must be approved before launch. COD and Resend email queueing are implemented; online payments, SMS/WhatsApp and Cloudinary uploads are not included.
