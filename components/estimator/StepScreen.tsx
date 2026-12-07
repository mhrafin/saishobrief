"use client"

import { useEffect, useId, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, ArrowRight, LoaderCircle } from "lucide-react"
import { questions, type QuestionId } from "../../config/types"
import {
  getCompletedStepNumbers,
  getFirstUnanswered,
  getNextStep,
  getOption,
  getPreviousStep,
  getQuestion,
  getStepNumber,
} from "../../lib/answers"
import { useEstimator } from "./EstimatorProvider"
import EstimatorSkeleton from "./EstimatorSkeleton"
import OptionCard from "../OptionCard"
import ProgressPipelineHeader from "../ProgressPipelineHeader"

type StepScreenProps = {
  stepId: QuestionId
  isEdit: boolean
  fromResult: boolean
  showIncompleteNotice: boolean
}

export default function StepScreen({
  stepId,
  isEdit,
  fromResult,
  showIncompleteNotice,
}: StepScreenProps) {
  const router = useRouter()
  const { hydrated, state, setAnswer, setLastScreen } = useEstimator()
  const [error, setError] = useState<string | null>(null)
  const [navigating, setNavigating] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const optionsRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const subtitleId = useId()
  const errorId = useId()

  const question = getQuestion(stepId)
  const stepNumber = getStepNumber(stepId)
  const selectedId = state.answers[stepId]
  const completedSteps = getCompletedStepNumbers(state.answers)

  const stepIndex = questions.findIndex((candidate) => candidate.id === stepId)
  const missingBefore = questions
    .slice(0, stepIndex)
    .find(
      (candidate) =>
        !getOption(candidate, state.answers[candidate.id] ?? ""),
    )
  const missing = isEdit ? getFirstUnanswered(state.answers) : missingBefore?.id

  useEffect(() => {
    setError(null)
    setNavigating(false)
  }, [stepId])

  useEffect(() => {
    if (hydrated && missing) {
      router.replace(`/estimate/${missing}?notice=incomplete`)
    }
  }, [hydrated, missing, router])

  useEffect(() => {
    if (hydrated && !missing) setLastScreen(stepId)
  }, [hydrated, missing, setLastScreen, stepId])

  useEffect(() => {
    if (!hydrated || missing) return

    const frame = requestAnimationFrame(() => {
      headingRef.current?.focus({ preventScroll: true })
      headingRef.current?.scrollIntoView({ block: "start" })
    })

    return () => cancelAnimationFrame(frame)
  }, [hydrated, missing, stepId])

  function focusOptions() {
    const selected = optionsRef.current?.querySelector<HTMLInputElement>(
      'input[type="radio"]:checked',
    )
    const first = optionsRef.current?.querySelector<HTMLInputElement>(
      'input[type="radio"]',
    )
    ;(selected ?? first)?.focus()
  }

  function returnToEstimate() {
    if (isEdit) {
      router.push("/estimate/result")
      return
    }

    if (fromResult) {
      router.back()
    } else {
      router.push("/estimate/result")
    }
  }

  function handleBack() {
    if (isEdit) {
      returnToEstimate()
      return
    }

    if (stepNumber === 1) {
      router.push("/")
      return
    }

    if (window.history.length > 1) {
      router.back()
      return
    }

    const previous = getPreviousStep(stepId)
    router.push(previous ? `/estimate/${previous}` : "/", { scroll: false })
  }

  function handleContinue() {
    if (!selectedId) {
      setError("Choose an option to continue.")
      requestAnimationFrame(focusOptions)
      return
    }

    setError(null)
    setNavigating(true)

    if (isEdit) {
      returnToEstimate()
      return
    }

    const next = getNextStep(stepId)
    router.push(next ? `/estimate/${next}` : "/estimate/result", {
      scroll: false,
    })
  }

  function handleStepSelect(targetStep: number) {
    const target = questions[targetStep - 1]
    if (!target || target.id === stepId) return

    const query = isEdit
      ? `?edit=1${fromResult ? "&from=result" : ""}`
      : ""
    router.push(`/estimate/${target.id}${query}`, { scroll: false })
  }

  if (!hydrated || missing) {
    return <EstimatorSkeleton label="Loading your question…" />
  }

  return (
    <main className="flex min-h-[calc(100dvh_-_4rem)] flex-col items-center gap-5 bg-background-1base px-4 py-8 sm:px-6 sm:py-12">
      <ProgressPipelineHeader
        currentStep={stepNumber}
        completedSteps={completedSteps}
        onStepSelect={handleStepSelect}
      />

      <p className="sr-only" aria-live="polite">
        Step {stepNumber} of {questions.length}: {question.label}
      </p>

      <section
        aria-labelledby={titleId}
        className="w-full max-w-[780px] rounded-xl bg-white p-5 shadow-xs motion-safe:animate-step-in sm:p-8"
      >
        <div className="flex flex-col gap-2">
          {stepNumber === 1 && (
            <p className="text-xs leading-[1.5] font-semibold tracking-[0.04em] text-brand uppercase">
              Four questions · about two minutes · estimate before any email
            </p>
          )}
          <h2
            id={titleId}
            ref={headingRef}
            tabIndex={-1}
            className="font-display text-[1.75rem] leading-[1.2] tracking-[-0.02em] text-text-strong outline-none sm:text-[2rem]"
          >
            {question.title}
          </h2>
          <p
            id={subtitleId}
            className="max-w-[62ch] text-sm leading-[1.625] text-text-muted sm:text-base"
          >
            {question.subtitle}
          </p>
        </div>

        {showIncompleteNotice && (
          <p
            role="status"
            className="mt-5 rounded-lg bg-brand-soft/45 px-4 py-3 text-sm leading-[1.5] text-text-strong"
          >
            Answer this question first — then we can show your estimate.
          </p>
        )}

        <div
          ref={optionsRef}
          role="radiogroup"
          aria-labelledby={titleId}
          aria-describedby={error ? `${subtitleId} ${errorId}` : subtitleId}
          className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          {question.options.map((option) => (
            <OptionCard
              key={option.id}
              option={option}
              name={`question-${question.id}`}
              selected={selectedId === option.id}
              onSelect={(selected) => {
                setAnswer(question.id, selected.id)
                setError(null)
              }}
            />
          ))}
        </div>

        {error && (
          <p
            id={errorId}
            role="alert"
            className="mt-4 text-sm leading-[1.5] font-semibold text-red-800"
          >
            {error}
          </p>
        )}

        <div className="mt-7 flex flex-col-reverse gap-3 border-t border-background-3overlay pt-5 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold text-text-weak transition-colors duration-150 hover:bg-background-2raised hover:text-text-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand motion-reduce:transition-none sm:justify-start"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            {stepNumber === 1 && !isEdit ? "Back to home" : "Back"}
          </button>

          <button
            type="button"
            onClick={handleContinue}
            disabled={navigating}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-brand px-6 text-sm font-semibold tracking-[0.025em] text-white transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-wait disabled:opacity-70 motion-reduce:transition-none"
          >
            {navigating ? (
              <>
                <LoaderCircle
                  aria-hidden="true"
                  className="size-4 animate-spin motion-reduce:animate-none"
                />
                Loading…
              </>
            ) : (
              <>
                {isEdit
                  ? "Update estimate"
                  : stepNumber === questions.length
                    ? "See my estimate"
                    : "Continue"}
                <ArrowRight aria-hidden="true" className="size-4" />
              </>
            )}
          </button>
        </div>
      </section>
    </main>
  )
}
