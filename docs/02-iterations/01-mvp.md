# Iteration 01 — Estimator MVP

Status: implemented on `feat/estimator-journey`. Production go-live is gated on a
Turso database and Resend credentials.

## Goal

Turn a cold visitor into a pre-briefed lead without an email gate on the
estimate. The visitor answers four questions, sees a planning range, and can
optionally ask for a precise quote. The quote request reaches the studio by
email even when delivery fails on the first attempt.

## Journey

1. `/` — landing page CTA. It becomes "Resume your estimate" when this tab has
   answers, and "View your request" after a successful submission.
2. `/estimate/goal` → `/estimate/timeline` → `/estimate/deliverables` →
   `/estimate/content` — one question per route. Earlier questions must be
   answered before a later step opens.
3. `/estimate/result` — JPY cost range, week range, answer summary, edit links,
   deadline caution, start over. No download, no email gate.
4. `/estimate/request` — name, email, optional message. Answers travel in the
   form; the server recomputes the estimate rather than trusting the browser.
5. `/estimate/confirmation` — reference, submitted answers, estimate, and next
   steps. It renders from the receipt stored in this tab, so refreshing never
   sends a second request.

State lives in `sessionStorage` under `saishobrief.estimator.v1`, scoped to the
tab. Closing the tab ends the session. The confirmation receipt is part of that
same record.

## Estimate rules

The engine in `lib/estimate.ts` is pure and takes its config as an argument.
`data/questions.json` holds stable question/option ids, scores and duration
metadata; `data/bands.json` holds the pricing bands. The same config runs in the
browser and in the Server Action.

Each answer scores 1–4. The sum selects the highest band whose `minScore` is at
or below the score:

| Score | Cost range (JPY) | Timeline |
| ----- | ---------------- | -------- |
| 4–6 | ￥150,000–￥300,000 | 2–4 weeks |
| 7–9 | ￥300,000–￥600,000 | 4–7 weeks |
| 10–12 | ￥600,000–￥1,200,000 | 6–10 weeks |
| 13–16 | ￥1,200,000–￥2,500,000 | 8–13 weeks |

The result is a planning range, not a binding quote. Timeline answers carry a
`deadlineWeeks` value; when the selected band's upper week bound exceeds it, the
result shows a caution instead of pretending the date is achievable.

Money is formatted with `Intl.NumberFormat("ja-JP", { style: "currency",
currency: "JPY", maximumFractionDigits: 0 })`.

## Persistence and email

- Local development uses `@libsql/client` + Drizzle with
  `DATABASE_URL=file:./local.db`.
- Production switches to Turso by changing only `DATABASE_URL` and
  `DATABASE_AUTH_TOKEN`. Run `npm run db:migrate` once with those values to
  create the tables. Do not deploy the local file database to Vercel.
- The Server Action writes the lead first, then attempts delivery. A delivery
  failure leaves the lead `pending`; the cron route
  `/api/cron/retry-leads` retries it. A stale `sending` claim is reset after ten
  minutes so a crashed invocation cannot strand a lead.
- `EMAIL_TRANSPORT=dry-run` (default outside production) logs the brief and
  stores the lead as `dry_run`. `EMAIL_TRANSPORT=resend` sends through Resend.
  `EMAIL_TRANSPORT=fail` is a development-only switch for exercising the
  pending → cron retry path.
- Production refuses to boot with the dry-run or fail transport, a local file
  database, or placeholder secrets.

Copy `.env.example` to `.env` for local work. Next.js loads it, and the Drizzle
CLI reads it for migrations too. Production needs at least:

```
DATABASE_URL=libsql://…
DATABASE_AUTH_TOKEN=…
EMAIL_TRANSPORT=resend
RESEND_API_KEY=…
RESEND_FROM_EMAIL=briefs@your-verified-domain
OWNER_EMAIL=you@your-domain
SPAM_HASH_SALT=<long random value>
CRON_SECRET=<long random value>
```

`vercel.json` schedules the retry route daily at 09:00 UTC. Raise the frequency
if the deployment plan allows it.

## Spam handling

- Off-screen `company_website` honeypot; any value rejects the request.
- Length caps on every field (name 100, email 254, message 2,000) and a
  validated email format.
- Answer payloads accept only known question/option ids.
- DB-backed limits, keyed by HMAC-SHA256 hashes of IP and email:
  5 requests/IP/hour, 20 requests/IP/day, 3 requests/email/hour.
- The submission key makes retries idempotent. Replaying the same key and
  payload returns the original receipt and bypasses the rate limit; changing
  the payload with the same key is rejected.
- No CAPTCHA in this iteration. Add one if the DB-backed limits prove
  insufficient in production. The IP limit trusts the hosting platform's
  forwarded-IP header; behind another proxy, configure trusted headers first.

## Accessibility and interaction

- Each question is a native radio group with a visible selected check, not
  colour alone.
- Heading focus and scroll reset on every step and result screen; validation
  moves focus to the first invalid field.
- Errors use `role="alert"`; step changes and the final range have screen-reader
  announcements. The progress header exposes completed steps as buttons.
- Minimum 44px targets, visible focus rings, and motion that respects
  `prefers-reduced-motion`.
- The confirmation is tab-scoped and does not resend on refresh. The request
  route replaces itself in history after success.

## Verification

- `npm run test:run` — estimator, config, validation and resume-target tests.
- `npm run typecheck` — strict TypeScript.
- `npm run build` — production build.
- Manual: complete the four questions, edit one answer, start over, submit in
  dry-run, refresh the confirmation, then set `EMAIL_TRANSPORT=fail` and run the
  cron route with the bearer secret to confirm the retry.

## Deferred

- Turso database and Resend domain provisioning.
- Visitor receipt email (the confirmation screen is the receipt).
- CAPTCHA or an edge WAF rule.
- Analytics and funnel measurement.
- Localized Japanese interface copy.
