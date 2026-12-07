"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import type { QuestionId } from "../../config/types"
import {
  clearEstimatorState,
  createEmptyEstimatorState,
  createSubmissionKey,
  loadEstimatorState,
  saveEstimatorState,
  type EstimatorScreen,
  type PersistedEstimatorState,
} from "../../lib/estimator-storage"
import type { QuoteDraft, Receipt } from "../../lib/quote-types"

type EstimatorContextValue = {
  hydrated: boolean
  state: PersistedEstimatorState
  setAnswer: (questionId: QuestionId, optionId: string) => void
  setLastScreen: (screen: EstimatorScreen) => void
  setDraftField: (field: keyof QuoteDraft, value: string) => void
  ensureSubmissionKey: () => void
  markSubmitted: (receipt: Receipt) => void
  startOver: () => void
}

const EstimatorContext = createContext<EstimatorContextValue | null>(null)

export function EstimatorProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedEstimatorState>(
    createEmptyEstimatorState,
  )
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    const stored = loadEstimatorState()
    if (stored) setState(stored)
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (hydrated) saveEstimatorState(state)
  }, [hydrated, state])

  const setAnswer = useCallback(
    (questionId: QuestionId, optionId: string) => {
      setState((previous) => ({
        ...previous,
        answers: { ...previous.answers, [questionId]: optionId },
      }))
    },
    [],
  )

  const setLastScreen = useCallback((screen: EstimatorScreen) => {
    setState((previous) =>
      previous.lastScreen === screen
        ? previous
        : { ...previous, lastScreen: screen },
    )
  }, [])

  const setDraftField = useCallback(
    (field: keyof QuoteDraft, value: string) => {
      setState((previous) => ({
        ...previous,
        draft: { ...previous.draft, [field]: value },
      }))
    },
    [],
  )

  const ensureSubmissionKey = useCallback(() => {
    setState((previous) =>
      previous.submissionKey
        ? previous
        : { ...previous, submissionKey: createSubmissionKey() },
    )
  }, [])

  const markSubmitted = useCallback((receipt: Receipt) => {
    setState((previous) => ({
      ...previous,
      receipt,
      submissionKey: undefined,
      lastScreen: "result",
    }))
  }, [])

  const startOver = useCallback(() => {
    clearEstimatorState()
    setState(createEmptyEstimatorState())
  }, [])

  const value = useMemo<EstimatorContextValue>(
    () => ({
      hydrated,
      state,
      setAnswer,
      setLastScreen,
      setDraftField,
      ensureSubmissionKey,
      markSubmitted,
      startOver,
    }),
    [
      hydrated,
      state,
      setAnswer,
      setLastScreen,
      setDraftField,
      ensureSubmissionKey,
      markSubmitted,
      startOver,
    ],
  )

  return (
    <EstimatorContext.Provider value={value}>
      {children}
    </EstimatorContext.Provider>
  )
}

export function useEstimator() {
  const value = useContext(EstimatorContext)
  if (!value) {
    throw new Error("useEstimator must be used inside EstimatorProvider")
  }
  return value
}
