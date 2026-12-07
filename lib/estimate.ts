import {
  estimatorConfig,
  type Answers,
  type EstimateResult,
  type EstimatorConfig,
} from "../config/types"
import { getSelectedAnswers } from "./answers"

/**
 * Pure estimate engine. It receives the config as an argument so the same
 * function can run in the browser and on the server.
 */
export function computeEstimate(
  answers: Answers,
  config: EstimatorConfig = estimatorConfig,
): EstimateResult | null {
  const selected = getSelectedAnswers(answers, config.questions)
  if (!selected) return null

  const score = selected.reduce((total, { option }) => total + option.score, 0)
  const sortedBands = [...config.bands].sort(
    (a, b) => a.minScore - b.minScore,
  )

  let band = sortedBands[0] ?? null
  for (const candidate of sortedBands) {
    if (candidate.minScore <= score) band = candidate
  }

  if (!band) return null

  const timeline = selected.find(({ question }) => question.id === "timeline")
  const deadlineWeeks = timeline?.option.deadlineWeeks ?? null
  const deadlineConflict =
    deadlineWeeks !== null && band.weeks.max > deadlineWeeks
      ? { deadlineWeeks, bandWeeks: band.weeks }
      : null

  return {
    band,
    score,
    answers: selected,
    deadlineConflict,
  }
}
