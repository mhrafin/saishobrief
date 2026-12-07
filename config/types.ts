import bandsJson from "../data/bands.json"
import questionsJson from "../data/questions.json"

export const QUESTION_IDS = [
  "goal",
  "timeline",
  "deliverables",
  "content",
] as const

export type QuestionId = (typeof QUESTION_IDS)[number]

export type DurationKind = "build" | "prep" | "none"

export type Option = {
  id: string
  name: string
  description: string
  score: number
  duration: string
  durationKind: DurationKind
  deadlineWeeks?: number | null
  pills?: string[]
}

export type Question = {
  id: QuestionId
  label: string
  title: string
  subtitle: string
  options: Option[]
}

export type Band = {
  minScore: number
  cost: { min: number; max: number }
  weeks: { min: number; max: number }
}

export type Answers = Partial<Record<QuestionId, string>>

export type SelectedAnswer = {
  question: Question
  option: Option
}

export type DeadlineConflict = {
  deadlineWeeks: number
  bandWeeks: { min: number; max: number }
}

export type EstimateResult = {
  band: Band
  score: number
  answers: SelectedAnswer[]
  deadlineConflict: DeadlineConflict | null
}

export type EstimatorConfig = {
  questions: readonly Question[]
  bands: readonly Band[]
}

export const questions = questionsJson as unknown as Question[]
export const bands = bandsJson as unknown as Band[]

export const estimatorConfig: EstimatorConfig = { questions, bands }
