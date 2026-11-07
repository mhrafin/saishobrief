# Decision

We are going to keep both frontend and backend in Next.js. There won't be a separate backend for it. As for database we are going to use good old SQLITE through an ORM.

> **Superseded in part by [ADR 002](002-hosting.md):** the app deploys serverless on Vercel, so the database is hosted SQLite — Turso (LibSQL) — instead of a local file. The Next.js full-stack decision and the choice of SQLite semantics through an ORM (Drizzle) still stand.

# Reason

We are keeping both FE and BE in Next.js so that we can use this project in other existing landing page without any friction. We choose sqlite for simplicity.

# Other Options

Among other options there are combination of Next.js + FastAPI, Astro + FastAPI, both of which will need a vps running. For a database there is PostgreSQL, which would have been a overkill for such a small project.
