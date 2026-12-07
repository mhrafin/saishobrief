import "server-only"

import { getServerEnv } from "../env"
import { sendDryRun } from "./dry-run"
import { renderBrief } from "./render"
import { sendResend } from "./resend"
import type { EmailBrief, SendResult } from "./types"

export async function sendBrief(brief: EmailBrief): Promise<SendResult> {
  const env = getServerEnv()
  const rendered = renderBrief(brief)

  if (env.EMAIL_TRANSPORT === "fail") {
    throw new Error("Simulated email failure requested by EMAIL_TRANSPORT=fail.")
  }

  if (env.EMAIL_TRANSPORT === "dry-run") {
    return sendDryRun(env, brief, rendered)
  }

  return sendResend(env, brief, rendered)
}
