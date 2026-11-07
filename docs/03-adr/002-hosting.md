# Decision

We are going to deploy SaishoBrief as a serverless app on Vercel. Because serverless functions have an ephemeral, mostly read-only filesystem, the local SQLite file from ADR 001 is replaced by Turso (LibSQL) — a hosted, SQLite-compatible database accessed through Drizzle (`drizzle-orm/libsql`). The owner has no dashboard: email is the only channel for receiving leads. To keep that single channel reliable, every lead is written to the database first with a delivery status, and a Vercel Cron job retries any lead still marked as pending.

# Reason

ADR 001 chose SQLite for simplicity and to avoid running a VPS. Hosting on Vercel keeps that spirit — no server to manage, push-to-deploy — but a local SQLite file cannot survive on serverless (ephemeral filesystem). Turso keeps the SQLite semantics and first-class Drizzle support, so the data layer stays as simple as originally intended while working on a serverless platform.

Email-only delivery keeps the product "not a CRM" (see docs/README.md). Since email is the owner's only window into new leads, a Resend outage or bounce would otherwise silently lose a lead even though it exists in the database. Writing the lead with a pending status before sending, then letting a daily cron retry failures, adds resilience without building any lead-management UI.

# Other Options

- **VPS with a local SQLite file**: works, but reintroduces server management that both ADR 001 and this decision avoid.
- **Neon / serverless Postgres**: viable, but heavier than a single-tenant lead-capture tool needs; ADR 001 already rejected Postgres as overkill.
- **Resend webhooks for bounce/failure handling**: more precise than periodic retry, but adds an endpoint and inbound-event handling for marginal benefit at this scale; can be layered on later if needed.
- **Admin dashboard to view leads**: rejected — contradicts the "not a CRM" constraint; the retry cron covers the delivery-failure gap instead.
