"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  CircleDollarSign,
  Mail,
  RotateCcw,
} from "lucide-react"
import { formatCostRange, formatWeeksRange } from "../../lib/format"
import { useEstimator } from "./EstimatorProvider"
import EstimatorSkeleton from "./EstimatorSkeleton"
import AnswerSummary from "./AnswerSummary"

function formatSubmittedAt(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date)
}

export default function ConfirmationScreen() {
  const router = useRouter()
  const { hydrated, state, startOver } = useEstimator()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const receipt = state.receipt

  useEffect(() => {
    if (!hydrated || !receipt) return

    const frame = requestAnimationFrame(() => {
      headingRef.current?.focus({ preventScroll: true })
      window.scrollTo({ top: 0 })
    })

    return () => cancelAnimationFrame(frame)
  }, [hydrated, receipt])

  if (!hydrated) {
    return <EstimatorSkeleton label="Loading your confirmation…" />
  }

  if (!receipt) {
    return (
      <main className="flex min-h-[calc(100dvh_-_4rem)] flex-col items-center justify-center bg-background-1base px-4 py-8 sm:px-6">
        <section
          aria-labelledby="confirmation-missing-title"
          className="w-full max-w-[520px] rounded-xl bg-white p-6 shadow-xs sm:p-8"
        >
          <h2
            id="confirmation-missing-title"
            className="font-display text-2xl leading-tight tracking-[-0.02em] text-text-strong"
          >
            No request in this tab
          </h2>
          <p className="mt-3 text-sm leading-[1.625] text-text-muted">
            Confirmations are kept in the tab where you submitted the request.
            If you are in a new tab or cleared site data, return to the original
            tab, or submit the request again from this one.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/estimate/request"
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-brand px-5 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              Start the request
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center justify-center rounded-lg px-3 text-sm font-semibold text-text-weak hover:bg-background-2raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              Back to home
            </Link>
          </div>
        </section>
      </main>
    )
  }

  const cost = formatCostRange(receipt.estimate.cost)
  const weeks = formatWeeksRange(receipt.estimate.weeks)
  const reference = receipt.leadId.slice(0, 8).toUpperCase()
  const rows = receipt.answers.map((answer) => ({
    questionId: answer.questionId,
    questionLabel: answer.questionLabel,
    optionName: answer.optionName,
  }))

  function handleStartOver() {
    startOver()
    router.replace("/estimate/goal")
  }

  return (
    <main className="flex min-h-[calc(100dvh_-_4rem)] flex-col items-center bg-background-1base px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex w-full max-w-[780px] flex-col gap-5">
        <p className="sr-only" aria-live="polite">
          Your request is in. Reference {reference}. We will reply to{" "}
          {receipt.email}.
        </p>

        <section
          aria-labelledby="confirmation-title"
          className="rounded-xl bg-white p-5 shadow-xs motion-safe:animate-result-in sm:p-8"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft/60 px-2.5 py-1 text-xs leading-4 font-semibold tracking-[0.02em] text-text-strong">
            <CheckCircle2 aria-hidden="true" className="size-3.5" />
            Request received
          </span>

          <h2
            id="confirmation-title"
            ref={headingRef}
            tabIndex={-1}
            className="mt-4 font-display text-[1.9rem] leading-[1.15] tracking-[-0.02em] text-text-strong outline-none sm:text-[2.25rem]"
          >
            Your brief is with the studio
          </h2>
          <p className="mt-3 max-w-[62ch] text-sm leading-[1.625] text-text-muted sm:text-base">
            We will read your answers and reply to{" "}
            <span className="font-semibold text-text-strong">
              {receipt.email}
            </span>{" "}
            with a precise quote. No other email will be sent, and nothing else
            is required from you.
          </p>

          <dl className="mt-6 grid gap-3 rounded-xl bg-background-2raised p-5 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <dt className="text-xs leading-4 font-semibold tracking-[0.04em] text-text-muted uppercase">
                Reference
              </dt>
              <dd className="font-display text-lg leading-6 text-text-strong">
                {reference}
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-xs leading-4 font-semibold tracking-[0.04em] text-text-muted uppercase">
                Received
              </dt>
              <dd className="text-sm leading-[1.5] text-text-strong">
                {formatSubmittedAt(receipt.submittedAt)}
              </dd>
            </div>
          </dl>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-background-2raised p-5">
              <div className="flex items-center gap-2 text-text-muted">
                <CircleDollarSign aria-hidden="true" className="size-4" />
                <p className="text-xs leading-4 font-semibold tracking-[0.04em] uppercase">
                  Estimate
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
                  Timeline
                </p>
              </div>
              <p className="mt-3 font-display text-3xl leading-tight tracking-[-0.02em] break-words text-text-strong">
                {weeks}
              </p>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="next-title"
          className="rounded-xl bg-white p-5 shadow-xs sm:p-6"
        >
          <h3
            id="next-title"
            className="font-display text-lg leading-6 font-medium text-text-strong"
          >
            What happens next
          </h3>
          <ol className="mt-4 flex flex-col gap-4">
            <li className="flex gap-3">
              <span
                aria-hidden="true"
                className="flex size-6 shrink-0 items-center justify-center rounded-full bg-background-2raised text-xs font-bold text-text-strong"
              >
                1
              </span>
              <p className="text-sm leading-[1.625] text-text-weak">
                The studio reviews your answers and the estimate they produced.
              </p>
            </li>
            <li className="flex gap-3">
              <span
                aria-hidden="true"
                className="flex size-6 shrink-0 items-center justify-center rounded-full bg-background-2raised text-xs font-bold text-text-strong"
              >
                2
              </span>
              <p className="text-sm leading-[1.625] text-text-weak">
                You get a reply with a precise quote and any scope questions.
              </p>
            </li>
            <li className="flex gap-3">
              <span
                aria-hidden="true"
                className="flex size-6 shrink-0 items-center justify-center rounded-full bg-background-2raised text-xs font-bold text-text-strong"
              >
                3
              </span>
              <p className="text-sm leading-[1.625] text-text-weak">
                If the range works for you, the next step is a short scope call.
              </p>
            </li>
          </ol>

          <p className="mt-4 flex items-start gap-2 border-t border-background-3overlay pt-4 text-xs leading-[1.5] text-text-weak">
            <Mail aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
            Keep this tab open to see your confirmation again. Refreshing does
            not send a second request.
          </p>
        </section>

        <section
          aria-labelledby="submitted-answers-title"
          className="rounded-xl bg-white p-5 shadow-xs sm:p-6"
        >
          <h3
            id="submitted-answers-title"
            className="font-display text-lg leading-6 font-medium text-text-strong"
          >
            What you sent
          </h3>
          <div className="mt-4">
            <AnswerSummary rows={rows} />
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-4">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand px-5 text-sm font-semibold tracking-[0.025em] text-white transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand motion-reduce:transition-none"
          >
            Back to home
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
          <button
            type="button"
            onClick={handleStartOver}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-text-weak transition-colors duration-150 hover:bg-white hover:text-text-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand motion-reduce:transition-none"
          >
            <RotateCcw aria-hidden="true" className="size-4" />
            Start a new estimate
          </button>
        </div>
      </div>
    </main>
  )
}
