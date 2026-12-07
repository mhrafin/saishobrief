# SaishoBrief

Turn cold site traffic into qualified, pre-briefed leads — with an instant estimator, not another "hi, I have an idea" email.

## Local setup

```bash
npm install
cp .env.example .env
npm run db:migrate
npm run dev
```

The estimator is at `/`. By default email is dry-run: the brief is printed to
the terminal and the lead is stored as `dry_run` in `local.db`.

## Scripts

- `npm run dev` — Next.js dev server.
- `npm run build` / `npm start` — production build and server.
- `npm run typecheck` — strict TypeScript check.
- `npm run test:run` — Vitest suite.
- `npm run db:generate` / `npm run db:migrate` — Drizzle migration workflow.

See `docs/02-iterations/01-mvp.md` for the estimator scope, pricing bands, spam
limits, and the production environment switch to Turso + Resend.
