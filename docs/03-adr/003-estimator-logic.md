# Decision

The estimator is split into two pieces, deliberately separated:

- **Engine** — a pure function `estimate(answers, config)` in `lib/estimate.ts`. It scores the answers and picks a pricing band. It contains no prices and no questions of its own.
- **Config** — a typed TypeScript module `config/estimator.ts`. It holds the questions (each option carries a `score`) and the pricing bands (`minScore` → cost range + timeline range) in a decision-table shape.

The engine receives the config as an argument; the app imports the config file and passes it in. The config lives in the repo — changes ship via `git push`, and Vercel auto-deploys. The engine runs client-side, so the instant estimate needs no server round-trip. It is not database-driven.

# Reason

This is a single-tenant tool: the owner is the only person who would ever edit prices or questions, and edits will be infrequent. A Vercel redeploy takes about a minute, and git gives us the audit trail (who changed which price, when) and rollback (revert the commit) for free.

A database-driven version would require schema design for questions and bands, runtime validation (data from a DB has no compile-time types), and the admin UI we already rejected in docs/README.md ("not a CRM").

The engine/config split keeps the database option open without paying for it now: swapping `import config from ...` for a database fetch of the same shape changes nothing else — the engine, tests, and UI stay identical. The decision is deferred, not foreclosed. Each band is a plain row, so every rule is unit-testable per-row.

# Other Options

- **Database-driven rules** — right if a non-developer ever needs to edit prices at runtime, or if per-site configs emerge (e.g. embedding into other landing pages). Revisit when one of those becomes a real need.
- **Hardcoded if/else in components** — rejected: it entangles pricing rules with UI code, so re-pricing means touching components, and the rules can't be tested in isolation.
- **Rules-engine product** (Drools and the like) — overkill for a solo, single-tenant tool; a small hand-rolled engine is the industry norm here.
