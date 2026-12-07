import { describe, expect, it } from "vitest"
import { renderBrief } from "./render"

const brief = {
  leadId: "abcdef12-0000-4000-8000-000000000000",
  createdAt: new Date("2026-01-01T10:30:00.000Z"),
  name: "Aki <script>alert(1)</script>",
  email: "aki@example.com",
  message: "Line one\nLine two",
  answers: [
    {
      questionId: "goal" as const,
      questionLabel: "Goal",
      optionId: "landing-page",
      optionName: "Single landing page",
    },
  ],
  estimate: {
    cost: { min: 150000, max: 300000 },
    weeks: { min: 2, max: 4 },
    currency: "JPY" as const,
  },
}

describe("renderBrief", () => {
  it("escapes user content in the HTML body", () => {
    const rendered = renderBrief(brief)

    expect(rendered.html).not.toContain("<script>alert(1)</script>")
    expect(rendered.html).toContain("&lt;script&gt;")
    expect(rendered.html).toContain("Line one<br />Line two")
  })

  it("keeps newlines out of the subject", () => {
    const rendered = renderBrief({
      ...brief,
      name: "Aki\nBcc: someone@example.com",
    })

    expect(rendered.subject).not.toContain("\n")
    expect(rendered.subject).toContain("Aki Bcc: someone@example.com")
  })

  it("includes the estimate and the answers", () => {
    const rendered = renderBrief(brief)

    expect(rendered.text).toContain("Goal: Single landing page")
    expect(rendered.text).toContain("2–4 weeks")
    expect(rendered.text).toContain("150,000")
    expect(rendered.text).toContain("1 Jan 2026")
  })
})
