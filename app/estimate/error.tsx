"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import { CircleAlert, RotateCcw } from "lucide-react"

export default function EstimateError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
  }, [])

  return (
    <main className="flex min-h-[calc(100dvh_-_4rem)] flex-col items-center justify-center bg-background-1base px-4 py-8 sm:px-6">
      <section
        aria-labelledby="estimate-error-title"
        className="w-full max-w-[520px] rounded-xl bg-white p-6 shadow-xs sm:p-8"
      >
        <span className="inline-flex size-10 items-center justify-center rounded-lg bg-red-50 text-red-800">
          <CircleAlert aria-hidden="true" className="size-5" />
        </span>
        <h2
          id="estimate-error-title"
          ref={headingRef}
          tabIndex={-1}
          className="mt-4 font-display text-2xl leading-tight tracking-[-0.02em] text-text-strong outline-none"
        >
          Something interrupted the estimator
        </h2>
        <p className="mt-3 text-sm leading-[1.625] text-text-muted">
          Your answers are still saved in this tab. Try again, or go back home
          and resume from there.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand px-5 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <RotateCcw aria-hidden="true" className="size-4" />
            Try again
          </button>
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
