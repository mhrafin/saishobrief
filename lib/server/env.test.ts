import { afterEach, describe, expect, it, vi } from "vitest"

const baseEnv = {
  DATABASE_URL: "file:./test.db",
  DATABASE_AUTH_TOKEN: "",
  EMAIL_TRANSPORT: "dry-run",
  RESEND_API_KEY: "",
  RESEND_FROM_EMAIL: "",
  OWNER_EMAIL: "owner@example.com",
  SPAM_HASH_SALT: "test-salt-value-long-enough",
  CRON_SECRET: "test-cron-secret-value",
  VERCEL: "",
  VERCEL_ENV: "",
}

function stubEnv(overrides: Record<string, string> = {}) {
  for (const [key, value] of Object.entries({ ...baseEnv, ...overrides })) {
    vi.stubEnv(key, value)
  }
}

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

describe("getServerEnv", () => {
  it("treats empty optional variables as unset", async () => {
    stubEnv({ EMAIL_TRANSPORT: "", RESEND_FROM_EMAIL: "" })
    const { getServerEnv } = await import("./env")
    const env = getServerEnv()

    expect(env.EMAIL_TRANSPORT).toBe("dry-run")
    expect(env.DATABASE_AUTH_TOKEN).toBeUndefined()
    expect(env.RESEND_FROM_EMAIL).toBeUndefined()
  })

  it("refuses a local file database on Vercel", async () => {
    stubEnv({ VERCEL: "1" })
    const { getServerEnv } = await import("./env")

    expect(() => getServerEnv()).toThrow(/cannot be used on Vercel/i)
  })

  it("refuses the dry-run transport in production", async () => {
    stubEnv({
      VERCEL: "1",
      VERCEL_ENV: "production",
      DATABASE_URL: "libsql://example.turso.io",
      EMAIL_TRANSPORT: "dry-run",
    })
    const { getServerEnv } = await import("./env")

    expect(() => getServerEnv()).toThrow(/resend/i)
  })

  it("refuses placeholder secrets in production", async () => {
    stubEnv({
      VERCEL: "1",
      VERCEL_ENV: "production",
      DATABASE_URL: "libsql://example.turso.io",
      EMAIL_TRANSPORT: "resend",
      RESEND_API_KEY: "re_test",
      RESEND_FROM_EMAIL: "briefs@example.com",
      OWNER_EMAIL: "studio@saishobrief.com",
      SPAM_HASH_SALT: "replace-with-a-long-random-string",
    })
    const { getServerEnv } = await import("./env")

    expect(() => getServerEnv()).toThrow(/example value/i)
  })
})
