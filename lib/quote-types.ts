import type { QuestionId } from "../config/types"

export type ReceiptAnswer = {
  questionId: QuestionId
  questionLabel: string
  optionId: string
  optionName: string
}

export type ReceiptEstimate = {
  cost: { min: number; max: number }
  weeks: { min: number; max: number }
  currency: "JPY"
}

export type Receipt = {
  leadId: string
  submittedAt: string
  email: string
  answers: ReceiptAnswer[]
  estimate: ReceiptEstimate
}

export type QuoteActionState =
  | { status: "idle" }
  | {
      status: "error"
      message: string
      fieldErrors?: Partial<Record<"name" | "email" | "message", string>>
    }
  | { status: "success"; receipt: Receipt }

export type QuoteDraft = {
  name: string
  email: string
  message: string
}
