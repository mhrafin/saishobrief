import { describe, expect, it } from "vitest"
import { estimatorConfig } from "../config/types"
import { validateEstimatorConfig } from "./config-validation"
import { computeEstimate } from "./estimate"
import { formatCostRange, formatCurrency, formatWeeksRange } from "./format"

const answers = {
  goal: "landing-page",
  timeline: "flexible",
  deliverables: "static",
  content: "ready",
}

describe("estimator config", () => {
  it("passes its own invariants", () => {
    expect(validateEstimatorConfig(estimatorConfig)).toEqual([])
  })
})

describe("computeEstimate", () => {
  it("returns the lowest band for four minimum answers", () => {
    const result = computeEstimate(answers)
    expect(result).not.toBeNull()
    expect(result?.score).toBe(4)
    expect(result?.band).toEqual({
      minScore: 4,
      cost: { min: 150000, max: 300000 },
      weeks: { min: 2, max: 4 },
    })
    expect(result?.deadlineConflict).toBeNull()
  })

  it("uses the supplied config rather than the shipped questions", () => {
    const result = computeEstimate(
      { goal: "landing-page" },
      {
        questions: estimatorConfig.questions.slice(0, 1),
        bands: [
          {
            minScore: 1,
            cost: { min: 1, max: 2 },
            weeks: { min: 1, max: 2 },
          },
        ],
      },
    )

    expect(result?.score).toBe(1)
    expect(result?.band).toEqual({
      minScore: 1,
      cost: { min: 1, max: 2 },
      weeks: { min: 1, max: 2 },
    })
  })

  it("returns the highest band and flags a deadline conflict", () => {
    const result = computeEstimate({
      goal: "web-app",
      timeline: "asap",
      deliverables: "custom-integrations",
      content: "scratch",
    })
    expect(result?.score).toBe(16)
    expect(result?.band.minScore).toBe(13)
    expect(result?.deadlineConflict).toEqual({
      deadlineWeeks: 2,
      bandWeeks: { min: 8, max: 13 },
    })
  })

  it("selects the middle band for mid-range answers", () => {
    const result = computeEstimate({
      goal: "marketing-site",
      timeline: "two-three-months",
      deliverables: "forms-cms",
      content: "light-edit",
    })
    expect(result?.score).toBe(8)
    expect(result?.band.minScore).toBe(7)
    expect(result?.deadlineConflict).toBeNull()
  })

  it("refuses partial answers", () => {
    expect(computeEstimate({ ...answers, content: undefined })).toBeNull()
  })

  it("refuses options that do not belong to the question", () => {
    expect(computeEstimate({ ...answers, content: "asap" })).toBeNull()
  })
})

describe("config validation", () => {
  it("catches duplicate option ids", () => {
    const broken = {
      ...estimatorConfig,
      questions: estimatorConfig.questions.map((question, index) =>
        index === 0
          ? {
              ...question,
              options: question.options.map((option) => ({
                ...option,
                id: "duplicate",
              })),
            }
          : question,
      ),
    }
    expect(validateEstimatorConfig(broken)).toContain(
      'Question "goal" has a duplicate option id "duplicate".',
    )
  })
})

describe("format", () => {
  it("formats JPY without decimals", () => {
    expect(formatCurrency(150000)).toContain("150,000")
    expect(formatCurrency(150000)).not.toContain(".00")
    expect(formatCostRange({ min: 150000, max: 300000 })).toContain("–")
  })

  it("formats week ranges", () => {
    expect(formatWeeksRange({ min: 1, max: 1 })).toBe("1 week")
    expect(formatWeeksRange({ min: 2, max: 4 })).toBe("2–4 weeks")
  })
})
