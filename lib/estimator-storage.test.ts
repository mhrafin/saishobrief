import { describe, expect, it } from "vitest"
import {
  createEmptyEstimatorState,
  getResumeTarget,
  type PersistedEstimatorState,
} from "./estimator-storage"
import type { Receipt } from "./quote-types"

const completeAnswers = {
  goal: "landing-page",
  timeline: "flexible",
  deliverables: "static",
  content: "ready",
}

const receipt: Receipt = {
  leadId: "00000000-0000-4000-8000-000000000000",
  submittedAt: "2026-01-01T00:00:00.000Z",
  email: "aki@example.com",
  answers: [
    {
      questionId: "goal",
      questionLabel: "Goal",
      optionId: "landing-page",
      optionName: "Single landing page",
    },
  ],
  estimate: {
    cost: { min: 150000, max: 300000 },
    weeks: { min: 2, max: 4 },
    currency: "JPY",
  },
}

function state(
  overrides: Partial<PersistedEstimatorState>,
): PersistedEstimatorState {
  return { ...createEmptyEstimatorState(), ...overrides }
}

describe("getResumeTarget", () => {
  it("starts at the first question for an empty state", () => {
    expect(getResumeTarget(createEmptyEstimatorState())).toBe("/estimate/goal")
  })

  it("resumes at the first unanswered question", () => {
    expect(
      getResumeTarget(
        state({
          answers: { goal: "landing-page", timeline: "flexible" },
        }),
      ),
    ).toBe("/estimate/deliverables")
  })

  it("resumes at the result when all answers exist", () => {
    expect(
      getResumeTarget(
        state({ answers: completeAnswers, lastScreen: "result" }),
      ),
    ).toBe("/estimate/result")
  })

  it("resumes at the request when the draft was open", () => {
    expect(
      getResumeTarget(
        state({ answers: completeAnswers, lastScreen: "request" }),
      ),
    ).toBe("/estimate/request")
  })

  it("prefers the confirmation when a receipt exists", () => {
    expect(
      getResumeTarget(
        state({ answers: completeAnswers, lastScreen: "result", receipt }),
      ),
    ).toBe("/estimate/confirmation")
  })
})
