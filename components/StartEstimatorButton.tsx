"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import {
  getResumeTarget,
  loadEstimatorState,
} from "../lib/estimator-storage"

type CtaState = {
  href: string
  label: string
}

const DEFAULT_CTA: CtaState = {
  href: "/estimate",
  label: "Start Project Estimator",
}

export default function StartEstimatorButton() {
  const [cta, setCta] = useState<CtaState>(DEFAULT_CTA)

  useEffect(() => {
    const state = loadEstimatorState()
    if (!state) return

    if (state.receipt) {
      setCta({ href: "/estimate/confirmation", label: "View your request" })
      return
    }

    const hasProgress = Object.keys(state.answers).length > 0
    if (hasProgress) {
      setCta({
        href: getResumeTarget(state),
        label: "Resume your estimate",
      })
    }
  }, [])

  return (
    <Link
      href={cta.href}
      className="inline-flex h-12 items-center gap-3 rounded-lg bg-brand px-8 text-sm font-semibold tracking-[0.025em] text-background-2raised transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand motion-reduce:transition-none"
    >
      {cta.label}
      <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
    </Link>
  )
}
