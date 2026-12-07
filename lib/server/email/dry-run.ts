import type { ServerEnv } from "../env"
import type { EmailBrief, RenderedEmail, SendResult } from "./types"

export async function sendDryRun(
  env: ServerEnv,
  brief: EmailBrief,
  rendered: RenderedEmail,
): Promise<SendResult> {
  console.info(
    [
      "",
      "[dry-run email]",
      `To: ${env.OWNER_EMAIL}`,
      `Reply-To: ${brief.email}`,
      `Subject: ${rendered.subject}`,
      "",
      rendered.text,
      "",
    ].join("\n"),
  )

  return {
    provider: "dry-run",
    messageId: `dry-run-${brief.leadId}`,
  }
}
