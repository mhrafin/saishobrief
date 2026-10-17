# What is this project?

SaishoBrief is a lead-qualification tool. A visitor answers questions about their project, gets an instant cost/timeline range back, and if they want a precise quote, leaves their email. Owner gets a structured, pre-filled brief in their inbox instead of a cold "hi, I have an idea" email. The estimation logics are managed through the admin.

# What is this project not?

- Not an AI-powered estimator. Estimates come from a transparent rules engine (base cost/time per project type + additive modifiers per feature), not an LLM guessing a number.
- Not a full CRM or sales pipeline tool. It captures and notifies, it doesn't manage follow-up, deals, or client relationships.
- Not a public SaaS product. It's a single-tenant tool.
- Not a replacement for the discovery call. The estimate is intentionally a rough range meant to qualify interest, not a binding quote.

# Who is this project for?

Primary: Meant to turn cold site traffic into qualified, pre-briefed leads.

Secondary: prospective business clients, early-stage founders or teams exploring "should I build this, and roughly what would it cost" who want a fast, no-pressure answer before booking a call.

## Navigate the Docs

- [Overview](./README.md) — project purpose, scope, and audience
- [Architecture](./01-diagrams/01-c4.md) — C4 model diagrams
- [Iterations](./02-iterations/01-mvp.md) — MVP scope and iteration notes
- [ADRs](./03-adr/001-stack.md) — Architecture Decision Records (stack decision)
