import "server-only"

import { createHmac, randomUUID } from "node:crypto"
import { and, eq, gte, lt, sql } from "drizzle-orm"
import { spamConfig } from "../../config/spam"
import type { Receipt, ReceiptAnswer, ReceiptEstimate } from "../quote-types"
import { db } from "../db"
import { leads, submissionAttempts, type Lead } from "../db/schema"
import { sendBrief } from "./email"
import type { EmailBrief } from "./email/types"
import { getServerEnv } from "./env"

export type LeadInsert = {
  idempotencyKey: string
  payloadHash: string
  name: string
  email: string
  message: string
  answers: ReceiptAnswer[]
  estimate: ReceiptEstimate
}

export function hashPayload(input: {
  name: string
  email: string
  message: string
  answers: Record<string, string>
}) {
  return createHmac("sha256", getServerEnv().SPAM_HASH_SALT)
    .update(
      JSON.stringify({
        name: input.name,
        email: input.email,
        message: input.message,
        answers: input.answers,
      }),
    )
    .digest("hex")
}

export function hashRateLimitKey(value: string) {
  return createHmac("sha256", getServerEnv().SPAM_HASH_SALT)
    .update(value.toLowerCase())
    .digest("hex")
}

export async function findLeadByKey(idempotencyKey: string) {
  const [lead] = await db
    .select()
    .from(leads)
    .where(eq(leads.idempotencyKey, idempotencyKey))
    .limit(1)
  return lead ?? null
}

export async function findLeadById(id: string) {
  const [lead] = await db.select().from(leads).where(eq(leads.id, id)).limit(1)
  return lead ?? null
}

export async function insertLead(input: LeadInsert) {
  const [lead] = await db
    .insert(leads)
    .values({
      id: randomUUID(),
      idempotencyKey: input.idempotencyKey,
      payloadHash: input.payloadHash,
      name: input.name,
      email: input.email,
      message: input.message || null,
      answersJson: JSON.stringify(input.answers),
      estimateJson: JSON.stringify(input.estimate),
      status: "pending",
    })
    .onConflictDoNothing({ target: leads.idempotencyKey })
    .returning()

  return lead ?? null
}

export function receiptFromLead(lead: Lead): Receipt {
  return {
    leadId: lead.id,
    submittedAt: lead.createdAt.toISOString(),
    email: lead.email,
    answers: JSON.parse(lead.answersJson) as ReceiptAnswer[],
    estimate: JSON.parse(lead.estimateJson) as ReceiptEstimate,
  }
}

function briefFromLead(lead: Lead): EmailBrief {
  return {
    leadId: lead.id,
    createdAt: lead.createdAt,
    name: lead.name,
    email: lead.email,
    message: lead.message ?? "",
    answers: JSON.parse(lead.answersJson) as ReceiptAnswer[],
    estimate: JSON.parse(lead.estimateJson) as ReceiptEstimate,
  }
}

export async function deliverLead(id: string) {
  const [claimed] = await db
    .update(leads)
    .set({
      status: "sending",
      attempts: sql`${leads.attempts} + 1`,
      lastAttemptAt: new Date(),
    })
    .where(and(eq(leads.id, id), eq(leads.status, "pending")))
    .returning()

  if (!claimed) return "skipped" as const

  try {
    const result = await sendBrief(briefFromLead(claimed))

    await db
      .update(leads)
      .set({
        status: result.provider === "dry-run" ? "dry_run" : "sent",
        deliveryProvider: result.provider,
        providerMessageId: result.messageId,
        lastError: null,
        sentAt: new Date(),
      })
      .where(eq(leads.id, id))

    return result.provider === "dry-run" ? ("dry_run" as const) : ("sent" as const)
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown email delivery error"

    await db
      .update(leads)
      .set({
        status: "pending",
        lastError: message.slice(0, 500),
      })
      .where(eq(leads.id, id))

    console.error("Lead delivery failed", { leadId: id, error: message })

    return "pending" as const
  }
}

async function countAttempts(
  scope: "ip" | "email",
  keyHash: string,
  since: Date,
) {
  const [row] = await db
    .select({ count: sql<number>`count(*)` })
    .from(submissionAttempts)
    .where(
      and(
        eq(submissionAttempts.scope, scope),
        eq(submissionAttempts.keyHash, keyHash),
        gte(submissionAttempts.createdAt, since),
      ),
    )

  return Number(row?.count ?? 0)
}

export async function isRateLimited(ip: string, email: string) {
  const now = Date.now()
  const hourAgo = new Date(now - 60 * 60 * 1000)
  const dayAgo = new Date(now - 24 * 60 * 60 * 1000)
  const ipHash = hashRateLimitKey(ip)
  const emailHash = hashRateLimitKey(email)

  const [ipHour, ipDay, emailHour] = await Promise.all([
    countAttempts("ip", ipHash, hourAgo),
    countAttempts("ip", ipHash, dayAgo),
    countAttempts("email", emailHash, hourAgo),
  ])

  return (
    ipHour >= spamConfig.ipPerHour ||
    ipDay >= spamConfig.ipPerDay ||
    emailHour >= spamConfig.emailPerHour
  )
}

export async function recordAttempts(ip: string, email: string) {
  const createdAt = new Date()
  await db.insert(submissionAttempts).values([
    {
      id: randomUUID(),
      scope: "ip",
      keyHash: hashRateLimitKey(ip),
      createdAt,
    },
    {
      id: randomUUID(),
      scope: "email",
      keyHash: hashRateLimitKey(email),
      createdAt,
    },
  ])
}

export async function cleanupAttempts() {
  const cutoff = new Date(
    Date.now() - spamConfig.attemptTtlHours * 60 * 60 * 1000,
  )
  await db
    .delete(submissionAttempts)
    .where(lt(submissionAttempts.createdAt, cutoff))
}

export async function retryPendingLeads(limit = 20) {
  const staleCutoff = new Date(
    Date.now() - spamConfig.staleSendingMinutes * 60 * 1000,
  )

  await db
    .update(leads)
    .set({ status: "pending" })
    .where(
      and(
        eq(leads.status, "sending"),
        lt(leads.lastAttemptAt, staleCutoff),
      ),
    )

  const pending = await db
    .select()
    .from(leads)
    .where(eq(leads.status, "pending"))
    .orderBy(leads.createdAt)
    .limit(limit)

  let sent = 0
  let skipped = 0

  for (const lead of pending) {
    const result = await deliverLead(lead.id)
    if (result === "sent" || result === "dry_run") sent += 1
    else skipped += 1
  }

  await cleanupAttempts()

  return {
    processed: pending.length,
    sent,
    skipped,
  }
}
