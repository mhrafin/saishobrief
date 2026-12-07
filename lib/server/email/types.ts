import type { ReceiptAnswer, ReceiptEstimate } from "../../quote-types"

export type EmailBrief = {
  leadId: string
  createdAt: Date
  name: string
  email: string
  message: string
  answers: ReceiptAnswer[]
  estimate: ReceiptEstimate
}

export type EmailProvider = "dry-run" | "resend"

export type SendResult = {
  provider: EmailProvider
  messageId: string
}

export type RenderedEmail = {
  subject: string
  text: string
  html: string
}
