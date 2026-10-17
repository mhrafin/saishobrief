# SaishoBrief

> Turn cold site traffic into qualified, pre-briefed leads — with an instant estimator, not another "hi, I have an idea" email.

![Status](https://img.shields.io/badge/status-planning-blue)
![Architecture](https://img.shields.io/badge/stack-Next.js%20%2B%20SQLite-black)

**SaishoBrief** is a lead-qualification tool. A visitor answers a few questions about their project, gets an instant cost/timeline range back, and — if they want a precise quote — leaves their email. You receive a structured, pre-filled brief in your inbox instead of a vague cold email. The estimation logic is managed through an admin interface.

Its single purpose: capture and notify. No CRM, no pipeline, no AI guessing numbers.

## Table of Contents

- [What It Does](#what-it-does)
- [Why It's Useful](#why-its-useful)
- [Planned Architecture](#planned-architecture)
- [Project Status](#project-status)
- [Getting Started](#getting-started)
- [Documentation](#documentation)
- [Getting Help](#getting-help)
- [Maintainers & Contributing](#maintainers--contributing)
- [License](#license)

## What It Does

The core flow, from the visitor's point of view:

1. **Answer** — the visitor responds to a short set of questions about their project (type, scope, features).
2. **Estimate** — a transparent rules engine returns an instant cost/timeline ranges.
3. **Qualify** — if the range fits their budget, they leave an email for a precise quote.
4. **Notify** — you (the owner) receive a structured, pre-filled brief in your inbox.

## Why It's Useful

- **Pre-briefed leads, not cold intros** — you get type, scope, features, and budget expectations before the first reply.
- **Instant response for visitors** — no waiting on a discovery call just to learn a ballpark.
- **Transparent estimation** — estimates come from a rules engine (base cost/time per project type + additive modifiers per feature), which you can tune through the admin UI. No LLM hallucinating numbers.
- **Embeddable into existing sites** — the Next.js single-app design means it can drop into an existing landing page without friction.
- **Deliberately narrow scope** — it captures and notifies. It doesn't manage follow-up, deals, or client relationships.

### What SaishoBrief Is *Not*

| It is not… | Because… |
| --- | --- |
| An AI-powered estimator | Estimates come from a transparent, editable rules engine — not an LLM guessing a number. |
| A CRM or sales pipeline tool | It captures and notifies; it doesn't manage deals or follow-up. |
| A public SaaS product | It's a single-tenant tool, meant for your own site. |
| A replacement for the discovery call | The estimate is a rough, qualifying range — not a binding quote. |

## Planned Architecture

See [docs/03-adr/001-stack.md](docs/03-adr/001-stack.md) for the full decision record.

| Concern | Choice | Rationale |
| --- | --- | --- |
| Frontend + Backend | **Next.js** (single app) | Embeds into existing landing pages without friction; no separate backend service or VPS. |
| Database | **SQLite** | Right-sized for a small, single-tenant tool; avoids standing up PostgreSQL. |

Rejected alternatives (Next.js + FastAPI, Astro + FastAPI, PostgreSQL) and the reasoning are documented in the ADR. Higher-level structure and component flows are being modeled in [docs/01-diagrams/01-c4.md](docs/01-diagrams/01-c4.md).

## Project Status

**Planning phase.** This repository currently holds the design documentation — MVP scope, C4 architecture diagrams, and ADRs. Source code is not yet present; the root layout already anticipates a Next.js app landing here (see `.gitignore`).

- MVP scope: [docs/02-iterations/01-mvp.md](docs/02-iterations/01-mvp.md)
- Architecture decisions: [docs/03-adr/001-stack.md](docs/03-adr/001-stack.md)

Specs are authored with the [OpenSpec](https://github.com/TuPrri/openspec) artifact workflow (see `.opencode/` for the command set), so changes are planned as verifiable specs before implementation.

## Getting Started

There's nothing to install yet — the project is in its design phase. Here's how to get oriented:

```bash
# 1. Clone the repository
git clone https://github.com/mhrafin/saishobrief.git
cd saishobrief

# 2. Read the project overview
open docs/README.md

# 3. Skim the stack decision
open docs/03-adr/001-stack.md
```

Once the MVP implementation lands, this section will grow into full setup instructions (environment, database, environment variables, and running the dev server).

If you're building something similar and want to follow or reuse the approach, the [Documentation](#documentation) section below is the best entry point.

## Documentation

All project documentation lives in [`docs/`](docs/README.md):

| Document | Contents |
| --- | --- |
| [`docs/README.md`](docs/README.md) | Project purpose, scope, audience — and what it's explicitly not |
| [`docs/01-diagrams/01-c4.md`](docs/01-diagrams/01-c4.md) | C4 model architecture diagrams |
| [`docs/02-iterations/01-mvp.md`](docs/02-iterations/01-mvp.md) | MVP scope and iteration notes |
| [`docs/03-adr/001-stack.md`](docs/03-adr/001-stack.md) | ADR — Next.js + SQLite stack decision |

## Getting Help

- **Questions or feedback** — open an issue on [GitHub](https://github.com/mhrafin/saishobrief/issues).
- **Subject-matter questions** (How does estimation work? Why SQLite?) — check the [Documentation](#documentation) section first; most answers are already in the docs.
- **Build/usage problems** — once code exists, run `npm run dev` locally and include your Node version and steps to reproduce with any issue.

## Maintainers & Contributing

This is a personal project maintained by **[mhrafin](https://github.com/mhrafin)** to support their own business site. It's not seeking contributors at this time — but issues, feedback, and offers to help are always welcome.

If you'd like to contribute:

1. Open an issue first to discuss the change before writing code.
2. Match the existing documentation style — short, decision-focused docs (see the [ADR notes](docs/03-adr/001-stack.md) as an example).
3. Major architectural decisions go through an ADR in [docs/03-adr/](docs/03-adr/).

## License

A license has not been chosen yet. All rights are reserved by the maintainer until a LICENSE file is added.
