"use client"

import {
  useActionState,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
} from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  LoaderCircle,
  LockKeyhole,
  Send,
  ShieldCheck,
} from "lucide-react"
import { submitQuoteRequest } from "../../app/estimate/actions"
import { computeEstimate } from "../../lib/estimate"
import { formatCostRange, formatWeeksRange } from "../../lib/format"
import { getFirstUnanswered } from "../../lib/answers"
import type { QuoteActionState } from "../../lib/quote-types"
import { useEstimator } from "./EstimatorProvider"
import EstimatorSkeleton from "./EstimatorSkeleton"
import AnswerSummary from "./AnswerSummary"

type FieldName = "name" | "email" | "message"
type FieldErrors = Partial<Record<FieldName, string>>

const initialState: QuoteActionState = { status: "idle" }

function validateDraft(draft: {
  name: string
  email: string
  message: string
}): FieldErrors {
  const errors: FieldErrors = {}

  if (!draft.name.trim()) {
    errors.name = "Enter your name."
  } else if (draft.name.trim().length > 100) {
    errors.name = "Keep your name under 100 characters."
  }

  if (!draft.email.trim()) {
    errors.email = "Enter your email address."
  } else if (
    draft.email.trim().length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())
  ) {
    errors.email = "Enter an email address like name@example.com."
  }

  if (draft.message.trim().length > 2000) {
    errors.message = "Keep your message under 2,000 characters."
  }

  return errors
}

export default function QuoteRequestForm() {
  const router = useRouter()
  const {
    hydrated,
    state,
    setDraftField,
    ensureSubmissionKey,
    markSubmitted,
    setLastScreen,
  } = useEstimator()
  const [actionState, formAction, pending] = useActionState(
    submitQuoteRequest,
    initialState,
  )
  const [attempted, setAttempted] = useState(false)
  const [clientErrors, setClientErrors] = useState<FieldErrors>({})
  const [serverErrors, setServerErrors] = useState<FieldErrors>({})
  const nameRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const messageRef = useRef<HTMLTextAreaElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const nameId = useId()
  const emailId = useId()
  const messageId = useId()
  const nameErrorId = useId()
  const emailErrorId = useId()
  const messageErrorId = useId()

  const estimate = computeEstimate(state.answers)
  const hasEstimate = estimate !== null
  const firstUnanswered = getFirstUnanswered(state.answers)

  useEffect(() => {
    if (!hydrated || !hasEstimate || state.receipt) return

    const frame = requestAnimationFrame(() => {
      headingRef.current?.focus({ preventScroll: true })
      window.scrollTo({ top: 0 })
    })

    return () => cancelAnimationFrame(frame)
  }, [hasEstimate, hydrated, state.receipt])

  useEffect(() => {
    if (hydrated && hasEstimate && !state.receipt) setLastScreen("request")
  }, [hasEstimate, hydrated, setLastScreen, state.receipt])

  useEffect(() => {
    if (hydrated && !state.receipt) ensureSubmissionKey()
  }, [ensureSubmissionKey, hydrated, state.receipt])

  useEffect(() => {
    if (!hydrated) return
    if (state.receipt) {
      router.replace("/estimate/confirmation")
      return
    }
    if (!estimate && firstUnanswered) {
      router.replace(`/estimate/${firstUnanswered}?notice=incomplete`)
    }
  }, [estimate, firstUnanswered, hydrated, router, state.receipt])

  useEffect(() => {
    if (actionState.status !== "error") return
    setServerErrors((actionState.fieldErrors ?? {}) as FieldErrors)
    setAttempted(true)

    const firstField = (["name", "email", "message"] as const).find(
      (field) => actionState.fieldErrors?.[field],
    )
    if (firstField) {
      const refs = {
        name: nameRef,
        email: emailRef,
        message: messageRef,
      }
      refs[firstField].current?.focus()
    }
  }, [actionState])

  useEffect(() => {
    if (actionState.status === "success") {
      markSubmitted(actionState.receipt)
      router.replace("/estimate/confirmation")
    }
  }, [actionState, markSubmitted, router])

  if (!hydrated || !estimate) {
    return <EstimatorSkeleton label="Loading your quote request…" />
  }

  const errors: FieldErrors = { ...serverErrors, ...clientErrors }
  const cost = formatCostRange(estimate.band.cost)
  const weeks = formatWeeksRange(estimate.band.weeks)
  const rows = estimate.answers.map(({ question, option }) => ({
    questionId: question.id,
    questionLabel: question.label,
    optionName: option.name,
  }))

  function focusFirstError(nextErrors: FieldErrors) {
    const firstField = (["name", "email", "message"] as const).find(
      (field) => nextErrors[field],
    )
    if (!firstField) return

    const refs = {
      name: nameRef,
      email: emailRef,
      message: messageRef,
    }
    refs[firstField].current?.focus()
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const nextErrors = validateDraft(state.draft)
    setAttempted(true)
    setClientErrors(nextErrors)
    setServerErrors({})

    if (Object.keys(nextErrors).length > 0) {
      event.preventDefault()
      requestAnimationFrame(() => focusFirstError(nextErrors))
    }
  }

  function handleBlur(field: FieldName) {
    if (!attempted) return
    const nextErrors = validateDraft(state.draft)
    setClientErrors((previous) => ({
      ...previous,
      [field]: nextErrors[field],
    }))
  }

  function updateField(field: FieldName, value: string) {
    setDraftField(field, value)
    setClientErrors((previous) => ({ ...previous, [field]: undefined }))
    setServerErrors((previous) => ({ ...previous, [field]: undefined }))
  }

  const errorMessage =
    actionState.status === "error" ? actionState.message : null
  const nameError = errors.name
  const emailError = errors.email
  const messageError = errors.message

  return (
    <main className="flex min-h-[calc(100dvh_-_4rem)] flex-col items-center bg-background-1base px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex w-full max-w-[780px] flex-col gap-5">
        <Link
          href="/estimate/result"
          className="inline-flex w-fit min-h-11 items-center gap-2 rounded-lg px-2 text-sm leading-[1.5] font-semibold text-text-weak hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to your estimate
        </Link>

        <section
          aria-labelledby="request-title"
          className="rounded-xl bg-white p-5 shadow-xs sm:p-8"
        >
          <p className="text-xs leading-4 font-semibold tracking-[0.06em] text-brand uppercase">
            One last step
          </p>
          <h2
            id="request-title"
            ref={headingRef}
            tabIndex={-1}
            className="mt-2 font-display text-[1.9rem] leading-[1.15] tracking-[-0.02em] text-text-strong outline-none sm:text-[2.25rem]"
          >
            Request a precise quote
          </h2>
          <p className="mt-3 max-w-[62ch] text-sm leading-[1.625] text-text-muted sm:text-base">
            The estimate and your four answers are already below. Add a name, an
            email address and any message you want the studio to read.
          </p>

          <div className="mt-6 rounded-xl bg-background-2raised p-4 sm:p-5">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
              <p className="text-xs leading-4 font-semibold tracking-[0.04em] text-text-muted uppercase">
                Estimate
              </p>
              <p className="font-display text-xl leading-7 text-text-strong">
                {cost} · {weeks}
              </p>
            </div>
            <div className="mt-4 border-t border-background-3overlay pt-4">
              <AnswerSummary rows={rows} />
            </div>
          </div>

          <form
            action={formAction}
            onSubmit={handleSubmit}
            noValidate
            aria-busy={pending}
            className="mt-7 flex flex-col gap-5"
          >
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={nameId}
                className="text-sm leading-5 font-semibold text-text-strong"
              >
                Your name
              </label>
              <input
                ref={nameRef}
                id={nameId}
                name="name"
                type="text"
                autoComplete="name"
                maxLength={100}
                value={state.draft.name}
                onChange={(event) => updateField("name", event.target.value)}
                onBlur={() => handleBlur("name")}
                aria-invalid={nameError ? true : undefined}
                aria-describedby={nameError ? nameErrorId : undefined}
                className={`min-h-11 w-full rounded-lg border bg-white px-3 text-base text-text-strong shadow-xs placeholder:text-text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                  nameError ? "border-red-700" : "border-text-muted/70"
                }`}
                placeholder="Your name"
              />
              {nameError && (
                <p
                  id={nameErrorId}
                  className="text-sm leading-[1.5] font-semibold text-red-800"
                >
                  {nameError}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={emailId}
                className="text-sm leading-5 font-semibold text-text-strong"
              >
                Email address
              </label>
              <input
                ref={emailRef}
                id={emailId}
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                maxLength={254}
                value={state.draft.email}
                onChange={(event) => updateField("email", event.target.value)}
                onBlur={() => handleBlur("email")}
                aria-invalid={emailError ? true : undefined}
                aria-describedby={emailError ? emailErrorId : undefined}
                className={`min-h-11 w-full rounded-lg border bg-white px-3 text-base text-text-strong shadow-xs placeholder:text-text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                  emailError ? "border-red-700" : "border-text-muted/70"
                }`}
                placeholder="name@example.com"
              />
              {emailError && (
                <p
                  id={emailErrorId}
                  className="text-sm leading-[1.5] font-semibold text-red-800"
                >
                  {emailError}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={messageId}
                className="text-sm leading-5 font-semibold text-text-strong"
              >
                Anything else?{" "}
                <span className="font-normal text-text-muted">(optional)</span>
              </label>
              <textarea
                ref={messageRef}
                id={messageId}
                name="message"
                rows={5}
                maxLength={2000}
                value={state.draft.message}
                onChange={(event) =>
                  updateField("message", event.target.value)
                }
                onBlur={() => handleBlur("message")}
                aria-invalid={messageError ? true : undefined}
                aria-describedby={messageError ? messageErrorId : undefined}
                className={`w-full rounded-lg border bg-white px-3 py-2.5 text-base leading-[1.5] text-text-strong shadow-xs placeholder:text-text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                  messageError
                    ? "border-red-700"
                    : "border-text-muted/70"
                }`}
                placeholder="A deadline, a link, or anything that helps put the request in context."
              />
              {messageError && (
                <p
                  id={messageErrorId}
                  className="text-sm leading-[1.5] font-semibold text-red-800"
                >
                  {messageError}
                </p>
              )}
            </div>

            <input
              type="hidden"
              name="answers"
              value={JSON.stringify(state.answers)}
            />
            <input
              type="hidden"
              name="submission_key"
              value={state.submissionKey ?? ""}
            />

            <div
              aria-hidden="true"
              className="absolute -left-[9999px] h-px w-px overflow-hidden"
            >
              <label htmlFor="company_website">Company website</label>
              <input
                id="company_website"
                name="company_website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            {errorMessage && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 px-4 py-3 text-sm leading-[1.5] font-semibold text-red-800"
              >
                {errorMessage}
              </p>
            )}

            <div className="flex flex-col gap-4 border-t border-background-3overlay pt-5">
              <button
                type="submit"
                disabled={pending}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand px-6 text-sm font-semibold tracking-[0.025em] text-white transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-wait disabled:opacity-70 motion-reduce:transition-none"
              >
                {pending ? (
                  <>
                    <LoaderCircle
                      aria-hidden="true"
                      className="size-4 animate-spin motion-reduce:animate-none"
                    />
                    Sending your brief…
                  </>
                ) : (
                  <>
                    Request my quote
                    <Send aria-hidden="true" className="size-4" />
                  </>
                )}
              </button>

              <div className="flex flex-col gap-2 text-xs leading-[1.5] text-text-weak">
                <p className="flex items-start gap-2">
                  <LockKeyhole
                    aria-hidden="true"
                    className="mt-0.5 size-3.5 shrink-0"
                  />
                  Your email is only used to reply — no list, no CRM.
                </p>
                <p className="flex items-start gap-2">
                  <ShieldCheck
                    aria-hidden="true"
                    className="mt-0.5 size-3.5 shrink-0"
                  />
                  Your answers stay in this browser tab. They are sent only when
                  you request the quote.
                </p>
              </div>
            </div>
          </form>
        </section>
      </div>
    </main>
  )
}
