"use server"

import { siteConfig } from "../../config/site"
import { questions, type Answers } from "../../config/types"
import { computeEstimate } from "../../lib/estimate"
import type {
  QuoteActionState,
  ReceiptAnswer,
  ReceiptEstimate,
} from "../../lib/quote-types"
import { validateSubmission } from "../../lib/validation"
import { getClientIp } from "../../lib/server/request"
import {
  deliverLead,
  findLeadByKey,
  hashPayload,
  insertLead,
  isRateLimited,
  receiptFromLead,
  recordAttempts,
} from "../../lib/server/leads"

function normalizedAnswers(answers: Answers) {
  return Object.fromEntries(
    questions.map((question) => [question.id, answers[question.id] ?? ""]),
  )
}

function receiptAnswers(answers: Answers): ReceiptAnswer[] {
  return questions.map((question) => {
    const optionId = answers[question.id] ?? ""
    const option = question.options.find(
      (candidate) => candidate.id === optionId,
    )
    if (!option) throw new Error("Missing option while building receipt.")

    return {
      questionId: question.id,
      questionLabel: question.label,
      optionId: option.id,
      optionName: option.name,
    }
  })
}

export async function submitQuoteRequest(
  _previousState: QuoteActionState,
  formData: FormData,
): Promise<QuoteActionState> {
  try {
    const honeypot = String(formData.get("company_website") ?? "")
    if (honeypot.trim().length > 0) {
      return {
        status: "error",
        message: "We couldn't send this request. Please try again.",
      }
    }

    const validated = validateSubmission({
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      message: String(formData.get("message") ?? ""),
      submissionKey: String(formData.get("submission_key") ?? ""),
      answers: String(formData.get("answers") ?? ""),
    })

    if (!validated.ok) {
      return {
        status: "error",
        message: validated.message,
        fieldErrors: validated.fieldErrors,
      }
    }

    const { name, email, message, submissionKey, answers } = validated.data
    const estimate = computeEstimate(answers)
    if (!estimate) {
      return {
        status: "error",
        message: "Please answer all four questions before requesting a quote.",
      }
    }

    const payloadHash = hashPayload({
      name,
      email,
      message,
      answers: normalizedAnswers(answers),
    })

    const existing = await findLeadByKey(submissionKey)
    if (existing) {
      if (existing.payloadHash !== payloadHash) {
        return {
          status: "error",
          message:
            "This request was already received. Start a new request if you want to change it.",
        }
      }

      if (existing.status === "pending") {
        await deliverLead(existing.id).catch((error) => {
          console.error("Lead retry failed", error)
        })
      }

      return {
        status: "success",
        receipt: receiptFromLead(existing),
      }
    }

    const ip = await getClientIp()
    if (await isRateLimited(ip, email)) {
      return {
        status: "error",
        message:
          "Too many requests from this connection. Please try again later.",
      }
    }

    const receiptEstimate: ReceiptEstimate = {
      cost: estimate.band.cost,
      weeks: estimate.band.weeks,
      currency: siteConfig.currency,
    }

    const lead = await insertLead({
      idempotencyKey: submissionKey,
      payloadHash,
      name,
      email,
      message,
      answers: receiptAnswers(answers),
      estimate: receiptEstimate,
    })

    if (!lead) {
      const raced = await findLeadByKey(submissionKey)
      if (raced) {
        return {
          status: "success",
          receipt: receiptFromLead(raced),
        }
      }

      return {
        status: "error",
        message: "We couldn't save your request. Please try again.",
      }
    }

    await recordAttempts(ip, email).catch((error) => {
      console.error("Could not record spam attempt", error)
    })

    // The lead is durable now. A delivery failure stays pending for the cron
    // retry, so the visitor can still receive a truthful confirmation.
    await deliverLead(lead.id).catch((error) => {
      console.error("Lead delivery failed", error)
    })

    return {
      status: "success",
      receipt: receiptFromLead(lead),
    }
  } catch (error) {
    console.error("Quote request failed", error)
    return {
      status: "error",
      message:
        "We couldn't save your request right now. Your answers are still here; please try again.",
    }
  }
}
