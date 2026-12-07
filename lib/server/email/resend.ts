import { Resend } from "resend"
import type { ServerEnv } from "../env"
import type { EmailBrief, RenderedEmail, SendResult } from "./types"

export async function sendResend(
  env: ServerEnv,
  brief: EmailBrief,
  rendered: RenderedEmail,
): Promise<SendResult> {
  if (!env.RESEND_API_KEY || !env.RESEND_FROM_EMAIL) {
    throw new Error("Resend is selected but its credentials are missing.")
  }

  const resend = new Resend(env.RESEND_API_KEY)
  const { data, error } = await resend.emails.send({
    from: env.RESEND_FROM_EMAIL,
    to: env.OWNER_EMAIL,
    replyTo: brief.email,
    subject: rendered.subject,
    text: rendered.text,
    html: rendered.html,
  })

  if (error) {
    throw new Error(`Resend rejected the email: ${error.message}`)
  }

  return {
    provider: "resend",
    messageId: data?.id ?? `resend-${brief.leadId}`,
  }
}
