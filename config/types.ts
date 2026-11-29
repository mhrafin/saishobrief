import bandsJson from "../data/bands.json"
import questionsJson from "../data/questions.json"

type Option = {
  name: string
  description?: string
  score: number
}

type Question = {
  type: string
  name: string
  options: Option[]
}

type Band = {
  minScore: number
  cost: { min: number; max: number }
  weeks: { min: number; max: number }
}

export const questions: Question[] = questionsJson
export const bands: Band[] = bandsJson
