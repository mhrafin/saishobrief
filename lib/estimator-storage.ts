import {
  getSelectedAnswers,
  sanitizeAnswers,
} from "./answers"
import { QUESTION_IDS, type Answers, type QuestionId } from "../config/types"
import type { QuoteDraft, Receipt } from "./quote-types"

export const ESTIMATOR_STORAGE_KEY = "saishobrief.estimator.v1"

export type EstimatorScreen = QuestionId | "result" | "request"

export type PersistedEstimatorState = {
  version: 1
  answers: Answers
  lastScreen: EstimatorScreen
  draft: QuoteDraft
  submissionKey?: string
  receipt?: Receipt
}

export function createEmptyEstimatorState(): PersistedEstimatorState {
  return {
    version: 1,
    answers: {},
    lastScreen: "goal",
    draft: { name: "", email: "", message: "" },
  }
}

function isScreen(value: unknown): value is EstimatorScreen {
  return (
    value === "result" ||
    value === "request" ||
    (typeof value === "string" &&
      (QUESTION_IDS as readonly string[]).includes(value))
  )
}

function isDraft(value: unknown): value is QuoteDraft {
  if (!value || typeof value !== "object") return false
  const draft = value as Record<string, unknown>
  return (
    typeof draft.name === "string" &&
    typeof draft.email === "string" &&
    typeof draft.message === "string"
  )
}

function isReceipt(value: unknown): value is Receipt {
  if (!value || typeof value !== "object") return false
  const receipt = value as Partial<Receipt>
  const answersValid =
    Array.isArray(receipt.answers) &&
    receipt.answers.every(
      (answer) =>
        !!answer &&
        typeof answer.questionId === "string" &&
        (QUESTION_IDS as readonly string[]).includes(answer.questionId) &&
        typeof answer.questionLabel === "string" &&
        typeof answer.optionId === "string" &&
        typeof answer.optionName === "string",
    )

  return (
    typeof receipt.leadId === "string" &&
    typeof receipt.submittedAt === "string" &&
    typeof receipt.email === "string" &&
    answersValid &&
    !!receipt.estimate &&
    typeof receipt.estimate.cost?.min === "number" &&
    typeof receipt.estimate.cost?.max === "number" &&
    typeof receipt.estimate.weeks?.min === "number" &&
    typeof receipt.estimate.weeks?.max === "number" &&
    receipt.estimate.currency === "JPY"
  )
}

export function loadEstimatorState(): PersistedEstimatorState | null {
  if (typeof window === "undefined") return null

  try {
    const raw = window.sessionStorage.getItem(ESTIMATOR_STORAGE_KEY)
    if (!raw) return null

    const parsed = JSON.parse(raw) as Partial<PersistedEstimatorState>
    if (parsed.version !== 1) return null

    return {
      version: 1,
      answers: sanitizeAnswers(parsed.answers),
      lastScreen: isScreen(parsed.lastScreen) ? parsed.lastScreen : "goal",
      draft: isDraft(parsed.draft)
        ? parsed.draft
        : { name: "", email: "", message: "" },
      submissionKey:
        typeof parsed.submissionKey === "string"
          ? parsed.submissionKey
          : undefined,
      receipt: isReceipt(parsed.receipt) ? parsed.receipt : undefined,
    }
  } catch {
    return null
  }
}

export function saveEstimatorState(state: PersistedEstimatorState) {
  if (typeof window === "undefined") return

  try {
    window.sessionStorage.setItem(ESTIMATOR_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // A full or disabled sessionStorage must not break the estimator.
  }
}

export function clearEstimatorState() {
  if (typeof window === "undefined") return
  try {
    window.sessionStorage.removeItem(ESTIMATOR_STORAGE_KEY)
  } catch {
    // Ignore storage failures.
  }
}

export function createSubmissionKey() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }

  return `submission-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function getResumeTarget(state: PersistedEstimatorState) {
  if (state.receipt) return "/estimate/confirmation"

  const selected = getSelectedAnswers(state.answers)
  if (selected) {
    if (state.lastScreen === "result") return "/estimate/result"
    if (state.lastScreen === "request") return "/estimate/request"
    return `/estimate/${state.lastScreen}`
  }

  const firstUnanswered = QUESTION_IDS.find(
    (questionId) => !state.answers[questionId],
  )

  return `/estimate/${firstUnanswered ?? "goal"}`
}
