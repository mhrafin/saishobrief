import { describe, expect, it } from "vitest"
import { parseAnswers, sanitizeAnswers } from "./answers"
import { validateSubmission } from "./validation"

const completeAnswers = {
  goal: "landing-page",
  timeline: "flexible",
  deliverables: "static",
  content: "ready",
}

describe("answers", () => {
  it("accepts four known options", () => {
    expect(parseAnswers(completeAnswers)).toEqual(completeAnswers)
  })

  it("rejects a partial answer set", () => {
    expect(parseAnswers({ ...completeAnswers, content: undefined })).toBeNull()
  })

  it("drops unknown keys and invalid options when sanitizing", () => {
    expect(
      sanitizeAnswers({
        ...completeAnswers,
        extra: "ignored",
        content: "not-an-option",
      }),
    ).toEqual({
      goal: "landing-page",
      timeline: "flexible",
      deliverables: "static",
    })
  })
})

describe("validateSubmission", () => {
  const valid = {
    name: "Aki Tanaka",
    email: "Aki@Example.com",
    message: "We launch in spring.",
    submissionKey: "00000000-0000-4000-8000-000000000000",
    answers: JSON.stringify(completeAnswers),
  }

  it("accepts a valid request and normalizes the email", () => {
    const result = validateSubmission(valid)
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.data.email).toBe("aki@example.com")
      expect(result.data.answers).toEqual(completeAnswers)
    }
  })

  it("reports field errors for an invalid email", () => {
    const result = validateSubmission({ ...valid, email: "not-an-email" })
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.fieldErrors?.email).toBeTruthy()
    }
  })

  it("rejects an empty name", () => {
    const result = validateSubmission({ ...valid, name: "   " })
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.fieldErrors?.name).toBeTruthy()
    }
  })

  it("rejects a missing submission key", () => {
    const result = validateSubmission({ ...valid, submissionKey: "short" })
    expect(result.ok).toBe(false)
  })

  it("rejects partial answers", () => {
    const result = validateSubmission({
      ...valid,
      answers: JSON.stringify({ goal: "landing-page" }),
    })
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.message).toContain("four questions")
    }
  })
})
