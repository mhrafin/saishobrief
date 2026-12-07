import {
  index,
  integer,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core"

export const leads = sqliteTable(
  "leads",
  {
    id: text("id").primaryKey(),
    idempotencyKey: text("idempotency_key").notNull().unique(),
    payloadHash: text("payload_hash").notNull(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    message: text("message"),
    answersJson: text("answers_json").notNull(),
    estimateJson: text("estimate_json").notNull(),
    status: text("status", {
      enum: ["pending", "sending", "sent", "dry_run"],
    })
      .notNull()
      .default("pending"),
    deliveryProvider: text("delivery_provider"),
    providerMessageId: text("provider_message_id"),
    attempts: integer("attempts").notNull().default(0),
    lastError: text("last_error"),
    lastAttemptAt: integer("last_attempt_at", { mode: "timestamp_ms" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
    sentAt: integer("sent_at", { mode: "timestamp_ms" }),
  },
  (table) => [
    index("leads_status_idx").on(table.status),
    index("leads_created_at_idx").on(table.createdAt),
  ],
)

export const submissionAttempts = sqliteTable(
  "submission_attempts",
  {
    id: text("id").primaryKey(),
    scope: text("scope", { enum: ["ip", "email"] }).notNull(),
    keyHash: text("key_hash").notNull(),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    index("attempts_lookup_idx").on(
      table.scope,
      table.keyHash,
      table.createdAt,
    ),
  ],
)

export type Lead = typeof leads.$inferSelect
export type NewLead = typeof leads.$inferInsert
export type SubmissionAttempt = typeof submissionAttempts.$inferSelect
