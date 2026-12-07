"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  CalendarClock,
  CircleDollarSign,
  RotateCcw,
  TriangleAlert,
} from "lucide-react"
import { computeEstimate } from "../../lib/estimate"
import { formatCostRange, formatWeeksRange } from "../../lib/format"
import { getFirstUnanswered } from "../../lib/answers"
import { useEstimator } from "./EstimatorProvider"
import EstimatorSkeleton from "./EstimatorSkeleton"
import AnswerSummary from "./AnswerSummary"

export default function EstimateResult() {
  const router = useRouter()
  const { hydrated, state, setLastScreen, startOver } = useEstimator()
  const [confirmingStartOver, setConfirmingStartOver] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const estimate = computeEstimate(state.answers)
  const hasEstimate = estimate !== null
  const firstUnanswered = getFirstUnanswered(state.answers)

  useEffect(() => {
    if (!hydrated) return
    if (!estimate && firstUnanswered) {
      router.replace(`/estimate/${firstUnanswered}?notice=incomplete`)
    }
  }, [estimate, firstUnanswered, hydrated, router])

  useEffect(() => {
    if (hydrated && estimate) setLastScreen("result")
  }, [estimate, hydrated, setLastScreen])

  useEffect(() => {
    if (!hydrated || !hasEstimate) return

    const frame = requestAnimationFrame(() => {
      headingRef.current?.focus({ preventScroll: true })
      window.scrollTo({ top: 0 })
    })

    return () => cancelAnimationFrame(frame)
  }, [hasEstimate, hydrated])

  if (!hydrated || !estimate) {
    return <EstimatorSkeleton label="Calculating your estimate…" />
  }

  const cost = formatCostRange(
    state.receipt?.estimate.cost ?? estimate.band.cost,
  )
  const weeks = formatWeeksRange(
    state.receipt?.estimate.weeks ?? estimate.band.weeks,
  )
  const rows =
    state.receipt?.answers ??
    estimate.answers.map(({ question, option }) => ({
      questionId: question.id,
      questionLabel: question.label,
      optionName: option.name,
    }))

  function handleStartOver() {
    startOver()
    router.replace("/estimate/goal")
  }

  return (
    <main className="flex min-h-[calc(100dvh_-_4rem)] flex-col items-center bg-background-1base px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex w-full max-w-[780px] flex-col gap-5">
        <p className="sr-only" aria-live="polite">
          Your estimate is {cost} and {weeks}.
        </p>

        <section
          aria-labelledby="estimate-title"
          className="rounded-xl bg-white p-5 shadow-xs motion-safe:animate-result-in sm:p-8"
        >
          <p className="text-xs leading-4 font-semibold tracking-[0.06em] text-brand uppercase">
            Your estimate
          </p>
          <h2
            id="estimate-title"
            ref={headingRef}
            tabIndex={-1}
            className="mt-2 font-display text-[1.9rem] leading-[1.15] tracking-[-0.02em] text-text-strong outline-none sm:text-[2.25rem]"
          >
            A planning range for your project
          </h2>
          <p className="mt-3 max-w-[62ch] text-sm leading-[1.625] text-text-muted sm:text-base">
            This is a range, not a single number — four answers cannot support
            more precision than that. It is yours to keep, with no email needed.
          </p>

          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-background-2raised p-5">
              <div className="flex items-center gap-2 text-text-muted">
                <CircleDollarSign aria-hidden="true" className="size-4" />
                <p className="text-xs leading-4 font-semibold tracking-[0.04em] uppercase">
                  Estimated cost
                </p>
              </div>
              <p className="mt-3 font-display text-3xl leading-tight tracking-[-0.02em] break-words text-text-strong">
                {cost}
              </p>
            </div>

            <div className="rounded-xl bg-background-2raised p-5">
              <div className="flex items-center gap-2 text-text-muted">
                <CalendarClock aria-hidden="true" className="size-4" />
                <p className="text-xs leading-4 font-semibold tracking-[0.04em] uppercase">
                  Estimated timeline
                </p>
              </div>
              <p className="mt-3 font-display text-3xl leading-tight tracking-[-0.02em] break-words text-text-strong">
                {weeks}
              </p>
            </div>
          </div>

          {estimate.deadlineConflict && !state.receipt && (
            <div
              role="status"
              className="mt-4 flex gap-3 rounded-lg bg-amber-50 px-4 py-3 text-sm leading-[1.5] text-amber-900"
            >
              <TriangleAlert
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
              <p>
                Your target date is tighter than this range. The quote
                conversation can focus on what could be staged or cut.
              </p>
            </div>
          )}

          <div className="mt-6 flex flex-col gap-2 border-t border-background-3overlay pt-5 text-sm leading-[1.625] text-text-muted">
            <p>
              This is a planning range, not a binding quote. A precise quote
              follows a short scope conversation.
            </p>
            <p>
              The range comes from a fixed scope and pricing table — the same
              answers always produce the same range.
            </p>
          </div>
        </section>

        <section
          aria-labelledby="answers-title"
          className="rounded-xl bg-white p-5 shadow-xs sm:p-6"
        >
          <h3
            id="answers-title"
            className="font-display text-lg leading-6 font-medium text-text-strong"
          >
            Your answers
          </h3>
          {state.receipt && (
            <p className="mt-1 text-xs leading-[1.5] text-text-weak">
              This is the version you sent. Start over if you want to change it.
            </p>
          )}
          <div className="mt-4">
            <AnswerSummary
              rows={rows}
              editHref={
                state.receipt
                  ? undefined
                  : (questionId) =>
                      `/estimate/${questionId}?edit=1&from=result`
              }
            />
          </div>
        </section>

        <section
          aria-labelledby="quote-title"
          className="rounded-xl bg-white p-5 shadow-xs sm:p-6"
        >
          <h3
            id="quote-title"
            className="font-display text-lg leading-6 font-medium text-text-strong"
          >
            Want a precise quote?
          </h3>
          <p className="mt-2 text-sm leading-[1.625] text-text-muted">
            {state.receipt
              ? "Your request is already with the studio. You can reopen the confirmation any time in this tab."
              : "Your four answers travel with the request, so you will not have to repeat them."}
          </p>

          <div className="mt-5 flex flex-col gap-4">
            <Link
              href={
                state.receipt ? "/estimate/confirmation" : "/estimate/request"
              }
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand px-6 text-sm font-semibold tracking-[0.025em] text-white transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand motion-reduce:transition-none sm:w-fit"
            >
              {state.receipt ? "View your request" : "Get a precise quote"}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>

            <p className="text-xs leading-[1.5] text-text-weak">
              Prefer to stop here? That is fine. Nothing else is required.
            </p>

            {confirmingStartOver ? (
              <div
                role="alert"
                className="flex flex-col gap-3 rounded-lg bg-background-2raised p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <p className="text-sm leading-[1.5] text-text-strong">
                  Start over? This clears your four answers.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleStartOver}
                    className="inline-flex min-h-11 items-center justify-center rounded-lg bg-brand px-4 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                  >
                    Yes, start over
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingStartOver(false)}
                    className="inline-flex min-h-11 items-center justify-center rounded-lg px-3 text-sm font-semibold text-text-weak hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-4 border-t border-background-3overlay pt-4">
                <button
                  type="button"
                  onClick={() => setConfirmingStartOver(true)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-text-weak transition-colors duration-150 hover:bg-background-2raised hover:text-text-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand motion-reduce:transition-none"
                >
                  <RotateCcw aria-hidden="true" className="size-4" />
                  Start over
                </button>
                <Link
                  href="/"
                  className="inline-flex min-h-11 items-center text-sm leading-[1.5] font-semibold text-text-muted underline decoration-background-3overlay underline-offset-4 hover:text-text-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  Back to home
                </Link>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}
