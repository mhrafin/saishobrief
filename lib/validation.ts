import { z } from "zod"
import { parseAnswers } from "./answers"

const nameSchema = z
  .string()
  .trim()
  .min(1, "Enter your name.")
  .max(100, "Keep your name under 100 characters.")

const emailSchema = z
  .string()
  .trim()
  .min(1, "Enter your email address.")
  .max(254, "Keep your email address under 254 characters.")
  .email("Enter an email address like name@example.com.")

const messageSchema = z
  .string()
  .trim()
  .max(2000, "Keep your message under 2,000 characters.")

const submissionKeySchema = z
  .string()
  .trim()
  .min(16, "The submission key is missing. Refresh the page and try again.")
  .max(120, "The submission key is invalid.")

export type ValidatedSubmission = {
  name: string
  email: string
  message: string
  submissionKey: string
  answers: NonNullable<ReturnType<typeof parseAnswers>>
}

export type ValidationResult =
  | { ok: true; data: ValidatedSubmission }
  | {
      ok: false
      message: string
      fieldErrors?: Partial<Record<"name" | "email" | "message", string>>
    }

function firstError(result: z.ZodSafeParseError<unknown>) {
  return result.error.issues[0]?.message ?? "Check this field."
}

export function validateSubmission(input: {
  name: string
  email: string
  message: string
  submissionKey: string
  answers: string
}): ValidationResult {
  const fieldErrors: Partial<
    Record<"name" | "email" | "message", string>
  > = {}

  const name = nameSchema.safeParse(input.name)
  if (!name.success) fieldErrors.name = firstError(name)

  const email = emailSchema.safeParse(input.email)
  if (!email.success) fieldErrors.email = firstError(email)

  const message = messageSchema.safeParse(input.message)
  if (!message.success) fieldErrors.message = firstError(message)

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      message: "Check the highlighted fields and try again.",
      fieldErrors,
    }
  }

  if (!name.success || !email.success || !message.success) {
    return {
      ok: false,
      message: "Check the highlighted fields and try again.",
      fieldErrors,
    }
  }

  const submissionKey = submissionKeySchema.safeParse(input.submissionKey)
  if (!submissionKey.success) {
    return {
      ok: false,
      message: firstError(submissionKey),
    }
  }

  let parsedAnswers: unknown
  try {
    parsedAnswers = JSON.parse(input.answers)
  } catch {
    return {
      ok: false,
      message: "Please answer all four questions before requesting a quote.",
    }
  }

  const answers = parseAnswers(parsedAnswers)
  if (!answers) {
    return {
      ok: false,
      message: "Please answer all four questions before requesting a quote.",
    }
  }

  return {
    ok: true,
    data: {
      name: name.data,
      email: email.data.toLowerCase(),
      message: message.data,
      submissionKey: submissionKey.data,
      answers,
    },
  }
}
