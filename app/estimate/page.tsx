"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import EstimatorSkeleton from "../../components/estimator/EstimatorSkeleton"
import { useEstimator } from "../../components/estimator/EstimatorProvider"
import { getResumeTarget } from "../../lib/estimator-storage"

export default function EstimateIndexPage() {
  const router = useRouter()
  const { hydrated, state } = useEstimator()

  useEffect(() => {
    if (!hydrated) return
    router.replace(getResumeTarget(state))
  }, [hydrated, router, state])

  return <EstimatorSkeleton label="Loading your estimate…" />
}
