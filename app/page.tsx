import { ArrowRight, Clock } from "lucide-react"
import Link from "next/link"
import FeatureCards from "../components/FeatureCards"

export default function Page() {
  return (
    <main className="flex min-h-[calc(100dvh_-_4rem)] flex-col items-center gap-12 bg-background-1base px-6 pt-12 pb-16">
      <section
        aria-labelledby="estimator-title"
        className="relative w-full max-w-[780px] overflow-hidden rounded-xl bg-background-2raised p-6 shadow-xs sm:p-12"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-[18.9%] left-[38.7%] h-[120%] w-[75.4%] rounded-full bg-linear-to-bl from-brand via-brand/25 via-30% to-transparent blur-[128px]"
        />
        <div className="relative flex flex-col items-start">
          <h2
            id="estimator-title"
            className="max-w-[642px] font-display text-[2rem] leading-[1.25] tracking-[-0.8px] text-text-strong sm:text-[2.5rem] sm:tracking-[-1px]"
          >
            Plan your project scope and budget with clear, transparent
            parameters.
          </h2>
          <p className="mt-3 max-w-[568px] text-base leading-[1.625] text-text-weak">
            Answer 4 straightforward questions regarding your core goals,
            schedule, and deliverables. You will instantly receive an honest
            cost range and timeline band—no sales calls or email gates required.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/estimate">
              <button
                type="button"
                className="inline-flex h-12 items-center gap-3 rounded-lg bg-brand px-8 text-sm font-semibold tracking-[0.025em] text-background-2raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                Start Project Estimator
                <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
              </button>
            </Link>

            <p className="inline-flex items-center gap-2 px-2 py-1 text-xs leading-[1.5] text-text-weak">
              <Clock
                aria-hidden="true"
                className="size-4 shrink-0 text-brand"
              />
              Typical completion time: under 2 minutes
            </p>
          </div>
          <p className="mt-2 pl-1 text-xs font-semibold tracking-[0.02em] text-text-weak sm:mt-1">
            4 quick steps • No email registration required
          </p>
        </div>
      </section>
      <FeatureCards />
    </main>
  )
}
