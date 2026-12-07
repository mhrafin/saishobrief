# SaishoBrief

**Instant project estimates that turn cold traffic into pre-briefed leads.**

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-087EA4?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Vitest](https://img.shields.io/badge/tested_with-Vitest-6E9F18?logo=vitest&logoColor=white)](https://vitest.dev)
[![Vercel](https://img.shields.io/badge/deploy-Vercel-000000?logo=vercel&logoColor=white)](https://vercel.com)

SaishoBrief is a single-tenant lead-qualification tool for a design and build studio. A visitor answers four questions about their project, immediately sees a planning cost and timeline range in JPY, and can optionally ask for a precise quote. The studio receives a structured brief by email instead of another cold "hi, I have an idea" message.

Seeing the estimate is free and ungated. Visitors do not need an account, an email address, or a sales call to see the range.

![SaishoBrief landing page](docs/screenshots/01-landing.png)

> **Status:** The MVP is implemented. Production go-live is gated on a Turso database and Resend credentials. See [the MVP notes](docs/02-iterations/01-mvp.md).

> **Scope:** SaishoBrief captures and emails leads. It is intentionally not a CRM: there is no admin dashboard, and it does not manage follow-ups, deals, or client relationships.

## What it does

1. **Asks four questions** — goal, timeline, deliverables, and content readiness.
2. **Shows an instant planning range** — cost in JPY and delivery in weeks, computed in the browser from a fixed rules table.
3. **Lets the visitor stop there** — no email gate, no download, and no follow-up required.
4. **Optionally captures a quote request** — name, email address, and an optional message.
5. **Recomputes on the server** — the server validates the payload and recomputes the estimate from the same config instead of trusting browser-supplied values.
6. **Delivers a structured brief** — the lead is stored first, then emailed to the studio; failed deliveries are retried by a cron job.
7. **Confirms in the same tab** — a receipt with a reference, the estimate, and next steps. Refreshing does not send a second request.

### Screens

Screenshots use sample answers and a local dry-run receipt.

| Question step | Estimate result |
| --- | --- |
| ![Question step](docs/screenshots/02-question.png) | ![Estimate result](docs/screenshots/03-result.png) |

| Quote request | Confirmation |
| --- | --- |
| ![Quote request form](docs/screenshots/04-request.png) | ![Confirmation screen](docs/screenshots/05-confirmation.png) |

## Why it is useful

- **No email gate.** Visitors get a useful answer before handing over any personal information, which makes the CTA feel like a service rather than a toll booth.
- **Deterministic and explainable.** The same four answers always produce the same range. The result is a planning band, not a single precise number, and the UI says so.
- **Config-driven pricing.** Questions, option scores, and pricing bands live in two JSON files. Changing a price is a reviewed commit and a redeploy, with git history and rollback for free.
- **Durable lead capture.** A lead is written to the database before email delivery is attempted. A failed send stays `pending` and is retried; an idempotency key prevents duplicate submissions from creating duplicate leads.
- **Spam-resistant without a CAPTCHA.** A honeypot, strict length and format validation, known-option checks, and database-backed rate limits keyed by HMAC-hashed IP and email.
- **Accessible by default.** Native radio groups, visible focus rings, 44px targets, `role="alert"` errors, screen-reader announcements, reduced-motion support, and tab-scoped confirmation state.
- **Small operational surface.** One Next.js app, one SQLite-compatible database, one email provider, and one daily cron job.

## How it works

```mermaid
flowchart LR
    Visitor[Visitor] --> UI[Estimator UI]
    subgraph App["Next.js app on Vercel"]
        UI --> Engine["Pure estimate engine<br/>lib/estimate.ts"]
        UI --> Action["Server Action<br/>submitQuoteRequest"]
        Action --> Engine
    end
    Action --> DB[("Turso / libSQL")]
    Action --> Resend["Resend"]
    Resend --> Owner["Studio inbox"]
    Cron["Vercel Cron<br/>/api/cron/retry-leads"] --> DB
    Cron --> Resend
```

The estimator runs client-side for an instant result. When the visitor requests a quote, the answers are posted to a Server Action; the server validates them, recomputes the estimate, and never trusts a price from the browser.

### Request lifecycle

1. **Validate** — honeypot, field lengths, email format, known question and option ids.
2. **Recompute** — `computeEstimate` runs on the server with the same config as the browser.
3. **Deduplicate** — the submission key is unique; replaying the same key and payload returns the original receipt, while changing the payload with the same key is rejected.
4. **Rate limit** — 5 requests/IP/hour, 20 requests/IP/day, and 3 requests/email/hour, keyed by HMAC-SHA256 hashes.
5. **Store first** — the lead is inserted with status `pending`.
6. **Deliver** — Resend sends the brief and the lead becomes `sent`; local dry-run stores it as `dry_run`.
7. **Retry** — failures stay `pending` and are picked up by the cron route. A stale `sending` claim is reset after 10 minutes.

Estimator state lives in `sessionStorage` under `saishobrief.estimator.v1` and is scoped to the tab. Closing the tab ends the session. The confirmation receipt is part of the same record, which is why a refresh never resubmits.

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router) with React 19 |
| Language | TypeScript, strict mode |
| Styling | Tailwind CSS 4 |
| Data | Drizzle ORM + libSQL (Turso in production, local SQLite in development) |
| Email | Resend, with a terminal dry-run transport for local development |
| Validation | Zod |
| Icons | Lucide |
| Tests | Vitest + Testing Library |
| Hosting | Vercel + Vercel Cron |

## Getting started

### Prerequisites

- **Node.js 20.9 or later** (required by Next.js 16)
- **npm**
- Optional: a [Turso](https://turso.tech) database and a [Resend](https://resend.com) account for production-like behavior. Neither is needed for local development.

### Run locally

```bash
# From the repository root
npm install
cp .env.example .env
npm run db:migrate
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The defaults are intentionally zero-setup:

- **Email is dry-run.** The rendered brief is printed to the terminal and the lead is stored as `dry_run`.
- **The database is a local file.** Drizzle uses `file:./local.db`; no Turso account or token is required.
- **The app boots locally without production secrets.** Production-only guards are described below.

To inspect the database, run `npm run db:studio` and open the Drizzle Studio URL it prints.

### Walk through the flow

1. Start at `/` and select **Start Project Estimator**.
2. Answer the four questions: goal, timeline, deliverables, and content.
3. On `/estimate/result`, review the cost and timeline range, then edit an answer to see the range change.
4. Select **Get a precise quote**, submit a name and email address, and check the terminal for the rendered brief.
5. Refresh the confirmation page: the receipt remains and no second lead is sent.

To exercise the retry path, set `EMAIL_TRANSPORT=fail` in `.env` and submit a request. The lead stays `pending`. Switch the transport back to `dry-run`, restart the dev server, then call the cron route with the `CRON_SECRET` value from your `.env`:

```bash
curl -H "Authorization: Bearer <your-cron-secret>" \
  http://localhost:3000/api/cron/retry-leads
```

### Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Next.js development server. |
| `npm run build` | Create a production build. |
| `npm start` | Serve the production build. |
| `npm run typecheck` | Run strict TypeScript checking. |
| `npm run test` | Run Vitest in watch mode. |
| `npm run test:run` | Run the Vitest suite once. |
| `npm run db:generate` | Generate a Drizzle migration from schema changes. |
| `npm run db:migrate` | Apply pending migrations to the configured database. |
| `npm run db:studio` | Open Drizzle Studio against the configured database. |

## Configuration

### Questions, scoring, and pricing bands

Two data files drive the estimator:

- [`data/questions.json`](data/questions.json) — question copy, option ids, scores (1–4), duration metadata, and optional deadline weeks.
- [`data/bands.json`](data/bands.json) — pricing bands, each with a `minScore`, a cost range, and a week range.

The score is the sum of the four selected option scores, so it ranges from 4 to 16. The engine picks the highest band whose `minScore` is at or below the total.

| Total score | Estimated cost (JPY) | Timeline |
| --- | --- | --- |
| 4–6 | ¥150,000–¥300,000 | 2–4 weeks |
| 7–9 | ¥300,000–¥600,000 | 4–7 weeks |
| 10–12 | ¥600,000–¥1,200,000 | 6–10 weeks |
| 13–16 | ¥1,200,000–¥2,500,000 | 8–13 weeks |

A band looks like this:

```json
{
  "minScore": 7,
  "cost": { "min": 300000, "max": 600000 },
  "weeks": { "min": 4, "max": 7 }
}
```

When a timeline answer has a `deadlineWeeks` value and the selected band's upper week bound exceeds it, the result shows a deadline caution instead of pretending the date is achievable.

> **Keep option ids stable.** Saved sessions, stored leads, and receipts reference question and option ids. Renaming an id is a data migration, not a copy edit.

### Environment variables

Copy [`.env.example`](.env.example) to `.env` to configure local development. The app has development defaults for most values, but the example file documents every knob.

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `DATABASE_URL` | Locally no; production yes | `file:./local.db` | libSQL/Turso connection string. |
| `DATABASE_AUTH_TOKEN` | Only for Turso | — | Auth token for the hosted database. |
| `EMAIL_TRANSPORT` | No | `dry-run` locally, `resend` on Vercel production | `dry-run`, `resend`, or `fail` (a development-only failure simulation). |
| `RESEND_API_KEY` | Production | — | Resend API key. |
| `RESEND_FROM_EMAIL` | Production | — | Verified sender address, for example `briefs@your-domain`. |
| `OWNER_EMAIL` | Production | `owner@example.com` | Where structured briefs are delivered. |
| `SPAM_HASH_SALT` | Production | Development value | HMAC salt for IP/email rate-limit hashes and payload hashes. Use a long random value. |
| `CRON_SECRET` | Production | Development value | Bearer token checked by `/api/cron/retry-leads`. |

Production refuses to boot with the dry-run or fail transport, a local file database, or placeholder secrets. This is enforced in [`lib/server/env.ts`](lib/server/env.ts).

### Using the estimate engine directly

The engine is a pure function that takes the config as an argument, so it can be reused outside the UI and tested in isolation.

```ts
import { computeEstimate } from "./lib/estimate"

const result = computeEstimate({
  goal: "marketing-site",
  timeline: "two-three-months",
  deliverables: "forms-cms",
  content: "light-edit",
})

// result?.band.cost  => { min: 300000, max: 600000 }
// result?.band.weeks => { min: 4, max: 7 }
// result?.score      => 8
```

`computeEstimate` returns `null` until all four questions have a valid option. See [`lib/estimate.ts`](lib/estimate.ts) and [`lib/estimate.test.ts`](lib/estimate.test.ts).

## Deployment

SaishoBrief deploys to Vercel as a serverless Next.js app. The local SQLite file cannot survive on Vercel, so production uses Turso (libSQL).

1. **Create a Turso database** and copy its URL and auth token.
2. **Apply migrations** against the hosted database:

   ```bash
   DATABASE_URL="libsql://your-database.turso.io" \
   DATABASE_AUTH_TOKEN="your-token" \
   npm run db:migrate
   ```

3. **Set Vercel environment variables** — at minimum `DATABASE_URL`, `DATABASE_AUTH_TOKEN`, `EMAIL_TRANSPORT=resend`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `OWNER_EMAIL`, `SPAM_HASH_SALT`, and `CRON_SECRET`.
4. **Deploy** the repository to Vercel.
5. **Verify the cron job.** [`vercel.json`](vercel.json) schedules `/api/cron/retry-leads` daily at 09:00 UTC. When `CRON_SECRET` is set, Vercel sends it as `Authorization: Bearer <CRON_SECRET>`.

To retry pending leads manually:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" \
  https://your-deployment.vercel.app/api/cron/retry-leads
```

The route returns `{ ok, processed, sent, skipped }`. Raise the schedule frequency if your Vercel plan allows it.

## Project structure

```text
app/
  api/cron/retry-leads/   # Authenticated retry endpoint for pending leads
  estimate/               # Question, result, request, and confirmation routes
  layout.tsx              # Fonts, metadata, shared header
components/
  estimator/              # Client flow, state provider, screens, form
  OptionCard.tsx          # Accessible radio-card component
  ProgressPipelineHeader.tsx
config/
  site.ts                 # Name, currency, locale
  spam.ts                 # Rate-limit and retry settings
  types.ts                # Question, band, answer, and estimate types
data/
  questions.json          # Questions, options, scores, durations
  bands.json              # Pricing and timeline bands
lib/
  estimate.ts             # Pure scoring engine
  answers.ts              # Answer lookup and resume helpers
  estimator-storage.ts    # sessionStorage persistence and resume targets
  validation.ts           # Zod submission validation
  server/                 # DB, email, rate limits, environment guards
drizzle/                  # Generated SQL migrations
docs/                     # Product scope, ADRs, diagrams, iteration notes
```

## Testing

```bash
npm run test:run   # Vitest suite
npm run typecheck  # strict TypeScript
npm run build      # production build
```

The test suite covers the estimate engine, config validation, answer/resume helpers, submission validation, email rendering, lead persistence and rate limiting, and the estimator flow. Integration tests use a local database.

## Documentation

- [Documentation index](docs/README.md) — what the project is, what it is not, and who it is for.
- [Estimator MVP notes](docs/02-iterations/01-mvp.md) — journey, estimate rules, persistence, spam handling, accessibility, and production switch.
- [ADR 001: Stack](docs/03-adr/001-stack.md) — why the frontend and backend stay in Next.js.
- [ADR 002: Hosting](docs/03-adr/002-hosting.md) — Vercel, Turso, and the email retry design.
- [ADR 003: Estimator logic](docs/03-adr/003-estimator-logic.md) — why the engine is pure and the config lives in the repo.
- [User flow](docs/01-diagrams/02-user-flow.md) — the visitor journey in Mermaid.
- [C4 component diagram](docs/01-diagrams/01-c4.puml) — PlantUML source for the system view.

## Getting help

- Start with the [documentation index](docs/README.md) and the [MVP notes](docs/02-iterations/01-mvp.md); they cover the product scope and the operational switches.
- For a bug or feature request, open an issue in the repository with steps to reproduce, expected versus actual behavior, and any relevant terminal output. Redact secrets, tokens, and real email addresses.
- For a security issue, contact the maintainer privately rather than opening a public issue.

## Contributing

Contributions are welcome. Before opening a pull request:

1. Fork the repository and create a focused branch.
2. Install dependencies with `npm install` and run the app locally.
3. Keep the estimate engine pure and keep pricing/questions in the data files. Do not hardcode prices in components.
4. Preserve stable question and option ids; stored sessions and leads depend on them.
5. Add or update tests for behavior changes.
6. Run `npm run test:run`, `npm run typecheck`, and `npm run build`.
7. For UI changes, include a screenshot and check keyboard navigation, focus states, and the 44px target minimum.

Follow the conventions in [`AGENTS.md`](AGENTS.md): prefer Tailwind utilities over custom theme variables, use Lucide icons rather than hand-drawn SVGs, and keep raw CSS values as a last resort.

## Maintainer

Maintained by [@mhrafin](https://github.com/mhrafin).

## License

No license file is currently included in this repository. Ask the maintainer before reusing the code outside this project.
