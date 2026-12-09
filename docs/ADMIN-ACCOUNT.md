# Administrator login changes

Open **Admin → Account & security** (`/admin/account`). Enter your current password, then change your login email, password, or both. Confirm any new password and choose **Save login details**.

- The database record in `users` is updated. Passwords are stored only as bcrypt hashes.
- The current password is required for every change.
- The endpoint enforces admin authorization, matching Origin, input validation, a per-account rate limit and unique login emails.
- The credential update and audit event are committed in one MongoDB transaction.
- Increasing `authVersion` invalidates old sessions. The current browser receives a fresh HttpOnly session cookie.
- Passwords and password hashes are not returned by the API or written to audit logs.

Public contact details are still edited separately in **Settings**. Changing a login email does not change the business email or `NOTIFICATION_EMAIL`.

`.env.local` admin credentials are initial setup values, not the source of truth for existing logins. Changing them alone does not update an existing account. Do not rerun setup/seed scripts to reset a password: use this screen while signed in. A forgotten-password recovery flow is not implemented; use an authorized database administration procedure if locked out.

The admin setup script refuses to create another login if an administrator already exists under a different email. It does not overwrite or restore the old credentials.

Use HTTPS in production. Do not share passwords or API keys in chat.
