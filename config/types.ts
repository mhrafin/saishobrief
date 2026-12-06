import bandsJson from "../data/bands.json"
import questionsJson from "../data/questions.json"

export type Option = {
  name: string
  description: string
  score: number
  duration: string
  pills?: string[]
}

type Question = {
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

export const questions: Question[] = questionsJson
export const bands: Band[] = bandsJson
