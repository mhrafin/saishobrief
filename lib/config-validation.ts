import {
  QUESTION_IDS,
  type EstimatorConfig,
  type QuestionId,
} from "../config/types"

export function validateEstimatorConfig(config: EstimatorConfig): string[] {
  const errors: string[] = []
  const expectedIds = [...QUESTION_IDS]

  if (config.questions.length !== expectedIds.length) {
    errors.push(
      `Expected ${expectedIds.length} questions, found ${config.questions.length}.`,
    )
  }

  config.questions.forEach((question, index) => {
    if (question.id !== expectedIds[index]) {
      errors.push(
        `Question ${index + 1} should be "${expectedIds[index]}", found "${question.id}".`,
      )
    }

    if (question.options.length !== 4) {
      errors.push(
        `Question "${question.id}" should have 4 options, found ${question.options.length}.`,
      )
    }

    const optionIds = new Set<string>()
    for (const option of question.options) {
      if (optionIds.has(option.id)) {
        errors.push(
          `Question "${question.id}" has a duplicate option id "${option.id}".`,
        )
      }
      optionIds.add(option.id)

      if (!Number.isFinite(option.score) || option.score < 1) {
        errors.push(
          `Option "${question.id}/${option.id}" has an invalid score.`,
        )
      }

      if (
        !["build", "prep", "none"].includes(option.durationKind)
      ) {
        errors.push(
          `Option "${question.id}/${option.id}" has an invalid durationKind.`,
        )
      }

      if (question.id === "timeline") {
        const deadline = option.deadlineWeeks
        if (
          deadline !== null &&
          (!Number.isFinite(deadline) || (deadline as number) <= 0)
        ) {
          errors.push(
            `Timeline option "${option.id}" needs a positive deadlineWeeks or null.`,
          )
        }
      }
    }
  })

  if (config.bands.length === 0) {
    errors.push("At least one pricing band is required.")
  }

  const sortedBands = [...config.bands].sort(
    (a, b) => a.minScore - b.minScore,
  )

  sortedBands.forEach((band, index) => {
    if (band.cost.min < 0 || band.cost.max < band.cost.min) {
      errors.push(`Band ${index + 1} has an invalid cost range.`)
    }
    if (band.weeks.min < 0 || band.weeks.max < band.weeks.min) {
      errors.push(`Band ${index + 1} has an invalid weeks range.`)
    }
    if (index > 0 && band.minScore <= sortedBands[index - 1].minScore) {
      errors.push(`Band ${index + 1} has a non-increasing minScore.`)
    }
  })

  const minPossibleScore = config.questions.reduce(
    (total, question) =>
      total +
      Math.min(...question.options.map((option) => option.score)),
    0,
  )
  const maxPossibleScore = config.questions.reduce(
    (total, question) =>
      total +
      Math.max(...question.options.map((option) => option.score)),
    0,
  )

  if (sortedBands[0] && sortedBands[0].minScore > minPossibleScore) {
    errors.push("The first band does not cover the minimum possible score.")
  }
  if (
    sortedBands[sortedBands.length - 1] &&
    sortedBands[sortedBands.length - 1].minScore > maxPossibleScore
  ) {
    errors.push("The last band does not cover the maximum possible score.")
  }

  return errors
}

export function assertQuestionId(value: string): QuestionId | null {
  return (QUESTION_IDS as readonly string[]).includes(value)
    ? (value as QuestionId)
    : null
}
