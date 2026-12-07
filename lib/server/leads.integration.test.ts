import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"
import { mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { randomUUID } from "node:crypto"

vi.mock("next/headers", () => ({
  headers: async () =>
    new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" }),
}))

const answers = {
  goal: "landing-page",
  timeline: "flexible",
  deliverables: "static",
  content: "ready",
}

const tempDir = mkdtempSync(path.join(tmpdir(), "saishobrief-test-"))
const databaseUrl = `file:${path.join(tempDir, "test.db")}`

type ActionsModule = typeof import("../../app/estimate/actions")
type DbModule = typeof import("../db")
type SchemaModule = typeof import("../db/schema")
type LeadsModule = typeof import("./leads")

let actions: ActionsModule
let database: DbModule
let schema: SchemaModule
let leads: LeadsModule

function submissionForm(overrides: Partial<Record<string, string>> = {}) {
  const form = new FormData()
  form.set("name", overrides.name ?? "Aki Tanaka")
  form.set("email", overrides.email ?? `aki-${randomUUID()}@example.com`)
  form.set("message", overrides.message ?? "Spring launch.")
  form.set("submission_key", overrides.submission_key ?? randomUUID())
  form.set("answers", overrides.answers ?? JSON.stringify(answers))
  form.set("company_website", overrides.company_website ?? "")
  return form
}

beforeAll(async () => {
  process.env.DATABASE_URL = databaseUrl
  process.env.EMAIL_TRANSPORT = "dry-run"
  process.env.OWNER_EMAIL = "owner@example.com"
  process.env.SPAM_HASH_SALT = "integration-test-salt-value"
  process.env.CRON_SECRET = "integration-test-cron-secret"
  delete process.env.VERCEL_ENV
  delete process.env.DATABASE_AUTH_TOKEN

  vi.spyOn(console, "info").mockImplementation(() => {})
  vi.spyOn(console, "error").mockImplementation(() => {})

  database = await import("../db")
  schema = await import("../db/schema")
  leads = await import("./leads")
  actions = await import("../../app/estimate/actions")

  const { migrate } = await import("drizzle-orm/libsql/migrator")
  await migrate(database.db, {
    migrationsFolder: path.resolve(process.cwd(), "drizzle"),
  })
})

afterAll(async () => {
  database?.client.close()
  rmSync(tempDir, { recursive: true, force: true })
})

describe("submitQuoteRequest", () => {
  it("stores the lead before returning a receipt", async () => {
    const form = submissionForm()
    const result = await actions.submitQuoteRequest({ status: "idle" }, form)

    expect(result.status).toBe("success")
    if (result.status !== "success") return

    const stored = await leads.findLeadById(result.receipt.leadId)
    expect(stored?.status).toBe("dry_run")
    expect(stored?.deliveryProvider).toBe("dry-run")
    expect(stored?.email).toBe(form.get("email"))
    expect(result.receipt.estimate.currency).toBe("JPY")
    expect(result.receipt.estimate.cost).toEqual({
      min: 150000,
      max: 300000,
    })
  })

  it("returns the original receipt for an idempotent replay", async () => {
    const form = submissionForm()
    const first = await actions.submitQuoteRequest({ status: "idle" }, form)
    const second = await actions.submitQuoteRequest({ status: "idle" }, form)

    expect(first.status).toBe("success")
    expect(second.status).toBe("success")
    if (first.status !== "success" || second.status !== "success") return
    expect(second.receipt.leadId).toBe(first.receipt.leadId)
  })

  it("rejects a changed payload that reuses a submission key", async () => {
    const key = randomUUID()
    await actions.submitQuoteRequest(
      { status: "idle" },
      submissionForm({ submission_key: key }),
    )
    const changed = await actions.submitQuoteRequest(
      { status: "idle" },
      submissionForm({ submission_key: key, name: "Someone Else" }),
    )

    expect(changed.status).toBe("error")
    if (changed.status === "error") {
      expect(changed.message).toContain("already received")
    }
  })

  it("silently accepts a honeypot submission without storing it", async () => {
    const before = await database.db.select().from(schema.leads)
    const result = await actions.submitQuoteRequest(
      { status: "idle" },
      submissionForm({ company_website: "https://spam.example" }),
    )
    const after = await database.db.select().from(schema.leads)

    expect(result.status).toBe("error")
    expect(after.length).toBe(before.length)
  })

  it("rejects invalid answers instead of trusting the client", async () => {
    const result = await actions.submitQuoteRequest(
      { status: "idle" },
      submissionForm({ answers: JSON.stringify({ goal: "landing-page" }) }),
    )

    expect(result.status).toBe("error")
  })

  it("rate limits a sixth request from the same IP", async () => {
    const results = []
    for (let index = 0; index < 6; index += 1) {
      results.push(
        await actions.submitQuoteRequest(
          { status: "idle" },
          submissionForm(),
        ),
      )
    }

    const last = results[5]
    expect(last.status).toBe("error")
    if (last.status === "error") {
      expect(last.message).toContain("Too many requests")
    }
  })
})

describe("retryPendingLeads", () => {
  it("delivers a pending lead and records its attempt", async () => {
    const [lead] = await database.db
      .insert(schema.leads)
      .values({
        id: randomUUID(),
        idempotencyKey: randomUUID(),
        payloadHash: "hash",
        name: "Pending Lead",
        email: "pending@example.com",
        message: null,
        answersJson: JSON.stringify([
          {
            questionId: "goal",
            questionLabel: "Goal",
            optionId: "landing-page",
            optionName: "Single landing page",
          },
        ]),
        estimateJson: JSON.stringify({
          cost: { min: 150000, max: 300000 },
          weeks: { min: 2, max: 4 },
          currency: "JPY",
        }),
        status: "pending",
      })
      .returning()

    const result = await leads.retryPendingLeads()
    expect(result.sent).toBeGreaterThanOrEqual(1)

    const stored = await leads.findLeadById(lead.id)
    expect(stored?.status).toBe("dry_run")
    expect(stored?.attempts).toBe(1)
  })
})
