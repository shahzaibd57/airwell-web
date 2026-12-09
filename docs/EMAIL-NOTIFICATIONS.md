# Email notifications

## Local testing

Add these private environment settings to the root `.env.local`:

```env
RESEND_API_KEY=your_private_resend_key
EMAIL_FROM=Airwell <onboarding@resend.dev>
NOTIFICATION_EMAIL=your_resend_account_email
EMAIL_TEST_MODE=true
```

The Resend onboarding sender can only send to the account owner's permitted address. In test mode both administrator alerts and optional customer acknowledgements are redirected to `NOTIFICATION_EMAIL`. They have different subjects and a `[LOCAL TEST]` prefix. No real customer receives these test messages.

Restart the development server if environment changes are not reflected.

Run `npm.cmd run email:test` to queue and send one connection-test email. This creates an email-log record only, not a booking/order, and never changes stock.

## Normal flow

1. A booking or order is saved with its email jobs in the same MongoDB transaction.
2. The customer receives their success response immediately.
3. Next.js `after()` processes queued emails using the Resend HTTPS API.
4. An administrator alert is created for each new request. A customer acknowledgement is also created if an email address was supplied.
5. Resend failures are saved separately and do not undo the booking/order.

Existing requests created before this integration are not automatically emailed.

To recover missing emails for one specific saved order, run `npm.cmd run email:order -- AW-your-order-reference`. This does not create an order or change stock. Already-sent jobs are preserved and not sent again. A customer acknowledgement can only be created if that order includes a customer email address. Checkout retries also reconcile missing email jobs for the same saved order.

## Delivery status and retries

Open **Admin → Emails** (`/admin/notifications`). This screen shows configuration status and the latest 30 email jobs. API keys and message bodies are never returned by the status endpoint.

“Sent” means accepted by Resend. It does not prove delivery to an inbox. Check Resend delivery logs and the inbox/spam folder. Delivery webhooks are not implemented.

Jobs retry up to five times with exponential backoff. Retries run during subsequent booking/order activity, through the admin **Process pending emails** button, or with `npm.cmd run email:retry`. There is no always-running background daemon or configured scheduler yet. Production needs a scheduled worker invoking this processing regularly.

Workers claim each job with a lease to prevent concurrent processing. Stable Resend idempotency keys protect retries. Jobs stop automatic attempts after 23 hours because Resend's idempotency window is 24 hours. Review expired/failed jobs in Resend before manually resending.

The email outbox contains customer information. Restrict admin access, protect backups and establish a retention/deletion policy before launch. Provider delivery logs also need a retention review.

## Before production

- Verify a sending domain in Resend and use an address on that domain in `EMAIL_FROM`.
- Set the correct business inbox in `NOTIFICATION_EMAIL`.
- Set `EMAIL_TEST_MODE=false` only after verifying the production configuration.
- Approve privacy disclosures for the email provider and actual business data handling.
- Configure scheduled processing, monitoring and retention.

This implementation sends email only. SMS and WhatsApp automation are not integrated.

## Code map

- `src/lib/email-config.js`: environment validation and test-mode rules.
- `src/lib/email-messages.js`: readable plain-text booking/order templates.
- `src/lib/send-email.js`: the Resend HTTP request.
- `src/models/Notification.js`: saved delivery jobs.
- `src/server/notifications.js`: queueing, leases and retries.
- `src/components/AdminNotifications.jsx`: administrator delivery log.
