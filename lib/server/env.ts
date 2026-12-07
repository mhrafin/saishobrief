import "server-only"

import { z } from "zod"

const envSchema = z.object({
  DATABASE_URL: z.string().min(1).default("file:./local.db"),
  DATABASE_AUTH_TOKEN: z.string().optional(),
  EMAIL_TRANSPORT: z.enum(["dry-run", "resend", "fail"]).optional(),
  RESEND_API_KEY: z.string().optional(),
  RESEND_FROM_EMAIL: z.string().min(3).optional(),
  OWNER_EMAIL: z.string().email().default("owner@example.com"),
  SPAM_HASH_SALT: z.string().min(16).default("dev-only-spam-hash-salt"),
  CRON_SECRET: z.string().min(8).default("dev-cron-secret"),
})

export type ServerEnv = {
  DATABASE_URL: string
  DATABASE_AUTH_TOKEN?: string
  EMAIL_TRANSPORT: "dry-run" | "resend" | "fail"
  RESEND_API_KEY?: string
  RESEND_FROM_EMAIL?: string
  OWNER_EMAIL: string
  SPAM_HASH_SALT: string
  CRON_SECRET: string
  isProductionDeployment: boolean
}

let cached: ServerEnv | null = null

export function getServerEnv(): ServerEnv {
  if (cached) return cached

  const parsed = envSchema.safeParse(
    Object.fromEntries(
      Object.entries(process.env).map(([key, value]) => [
        key,
        value === "" ? undefined : value,
      ]),
    ),
  )
  if (!parsed.success) {
    throw new Error(
      `Invalid server environment: ${parsed.error.issues
        .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
        .join("; ")}`,
    )
  }

  const isProductionDeployment = process.env.VERCEL_ENV === "production"
  const isHostedDeployment = Boolean(process.env.VERCEL)
  const transport =
    parsed.data.EMAIL_TRANSPORT ??
    (isProductionDeployment ? "resend" : "dry-run")

  if (isHostedDeployment && parsed.data.DATABASE_URL.startsWith("file:")) {
    throw new Error(
      "A local SQLite file cannot be used on Vercel. Set DATABASE_URL to a Turso/libSQL URL.",
    )
  }

  if (isProductionDeployment) {
    if (transport !== "resend") {
      throw new Error(
        "EMAIL_TRANSPORT must be set to resend in production. Dry-run must never be the production transport.",
      )
    }
    if (!parsed.data.RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY is required in production.")
    }
    if (!parsed.data.RESEND_FROM_EMAIL) {
      throw new Error("RESEND_FROM_EMAIL is required in production.")
    }
    if (parsed.data.OWNER_EMAIL === "owner@example.com") {
      throw new Error("OWNER_EMAIL must be configured in production.")
    }
    if (parsed.data.SPAM_HASH_SALT === "dev-only-spam-hash-salt") {
      throw new Error("SPAM_HASH_SALT must be set in production.")
    }
    if (
      parsed.data.SPAM_HASH_SALT === "replace-with-a-long-random-string"
    ) {
      throw new Error("SPAM_HASH_SALT still holds the example value.")
    }
    if (parsed.data.CRON_SECRET === "dev-cron-secret") {
      throw new Error("CRON_SECRET must be set in production.")
    }
    if (parsed.data.CRON_SECRET === "replace-with-a-long-random-string") {
      throw new Error("CRON_SECRET still holds the example value.")
    }
    if (parsed.data.DATABASE_URL.startsWith("file:")) {
      throw new Error(
        "A local SQLite file cannot be used in production. Set DATABASE_URL to a Turso/libSQL URL.",
      )
    }
  }
  cached = {
    DATABASE_URL: parsed.data.DATABASE_URL,
    DATABASE_AUTH_TOKEN: parsed.data.DATABASE_AUTH_TOKEN,
    EMAIL_TRANSPORT: transport,
    RESEND_API_KEY: parsed.data.RESEND_API_KEY,
    RESEND_FROM_EMAIL: parsed.data.RESEND_FROM_EMAIL,
    OWNER_EMAIL: parsed.data.OWNER_EMAIL,
    SPAM_HASH_SALT: parsed.data.SPAM_HASH_SALT,
    CRON_SECRET: parsed.data.CRON_SECRET,
    isProductionDeployment,
  }

  return cached
}
