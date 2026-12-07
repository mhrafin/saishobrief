import {
  questions,
  type Answers,
  type Question,
  type QuestionId,
  type SelectedAnswer,
} from "../config/types"

export function getQuestion(id: QuestionId): Question {
  const question = questions.find((candidate) => candidate.id === id)
  if (!question) throw new Error(`Unknown estimator question: ${id}`)
  return question
}

export function getOption(question: Question, optionId: string) {
  return question.options.find((option) => option.id === optionId)
}

export function getSelectedAnswers(
  answers: Answers,
  questionList: readonly Question[] = questions,
): SelectedAnswer[] | null {
  if (questionList.length === 0) return null

  const selected: SelectedAnswer[] = []

  for (const question of questionList) {
    const optionId = answers[question.id]
    if (!optionId) return null

    const option = getOption(question, optionId)
    if (!option) return null

    selected.push({ question, option })
  }

  return selected
}

export function getFirstUnanswered(answers: Answers): QuestionId | null {
  return questions.find((question) => !answers[question.id])?.id ?? null
}

export function getStepNumber(id: QuestionId) {
  return questions.findIndex((question) => question.id === id) + 1
}

export function getPreviousStep(id: QuestionId): QuestionId | null {
  const index = questions.findIndex((question) => question.id === id)
  return index > 0 ? questions[index - 1].id : null
}

export function getNextStep(id: QuestionId): QuestionId | null {
  const index = questions.findIndex((question) => question.id === id)
  return index >= 0 && index < questions.length - 1
    ? questions[index + 1].id
    : null
}

export function getCompletedStepNumbers(answers: Answers) {
  return questions.flatMap((question, index) =>
    getOption(question, answers[question.id] ?? "") ? [index + 1] : [],
  )
}

export function sanitizeAnswers(value: unknown): Answers {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {}

  const record = value as Record<string, unknown>
  const answers: Answers = {}

  for (const question of questions) {
    const optionId = record[question.id]
    if (typeof optionId !== "string") continue

    const option = getOption(question, optionId)
    if (option) answers[question.id] = option.id
  }

  return answers
}

export function parseAnswers(value: unknown): Answers | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null

  const record = value as Record<string, unknown>
  const answers: Answers = {}

  for (const question of questions) {
    const optionId = record[question.id]
    if (typeof optionId !== "string") return null

    const option = getOption(question, optionId)
    if (!option) return null

    answers[question.id] = option.id
  }

  return answers
}
