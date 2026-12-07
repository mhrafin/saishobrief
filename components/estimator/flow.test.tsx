// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { EstimatorProvider } from "./EstimatorProvider"
import StepScreen from "./StepScreen"
import EstimateResult from "./EstimateResult"
import QuoteRequestForm from "./QuoteRequestForm"
import ConfirmationScreen from "./ConfirmationScreen"
import { ESTIMATOR_STORAGE_KEY } from "../../lib/estimator-storage"
import type { Receipt } from "../../lib/quote-types"

const router = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
  back: vi.fn(),
}))

vi.mock("next/navigation", () => ({
  useRouter: () => router,
}))

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}))

vi.mock("../../app/estimate/actions", () => ({
  submitQuoteRequest: vi.fn(async () => ({ status: "idle" })),
}))

const answers = {
  goal: "landing-page",
  timeline: "flexible",
  deliverables: "static",
  content: "ready",
}

const receipt: Receipt = {
  leadId: "abcdef12-0000-4000-8000-000000000000",
  submittedAt: "2026-01-01T10:30:00.000Z",
  email: "aki@example.com",
  answers: [
    {
      questionId: "goal",
      questionLabel: "Goal",
      optionId: "landing-page",
      optionName: "Single landing page",
    },
    {
      questionId: "timeline",
      questionLabel: "Timeline",
      optionId: "flexible",
      optionName: "No fixed deadline",
    },
    {
      questionId: "deliverables",
      questionLabel: "Deliverables",
      optionId: "static",
      optionName: "A few static pages",
    },
    {
      questionId: "content",
      questionLabel: "Content",
      optionId: "ready",
      optionName: "Content is ready to go",
    },
  ],
  estimate: {
    cost: { min: 150000, max: 300000 },
    weeks: { min: 2, max: 4 },
    currency: "JPY",
  },
}

function seedState(overrides: Record<string, unknown> = {}) {
  window.sessionStorage.setItem(
    ESTIMATOR_STORAGE_KEY,
    JSON.stringify({
      version: 1,
      answers,
      lastScreen: "result",
      draft: { name: "", email: "", message: "" },
      ...overrides,
    }),
  )
}

function renderWithProvider(ui: React.ReactNode) {
  return render(<EstimatorProvider>{ui}</EstimatorProvider>)
}

beforeEach(() => {
  window.sessionStorage.clear()
  router.push.mockReset()
  router.replace.mockReset()
  router.back.mockReset()
  window.scrollTo = vi.fn()
  Element.prototype.scrollIntoView = vi.fn()
  window.requestAnimationFrame = (callback: FrameRequestCallback) => {
    callback(0)
    return 1
  }
  window.cancelAnimationFrame = vi.fn()
})

afterEach(() => {
  cleanup()
})

describe("StepScreen", () => {
  it("selects an answer and continues to the next question", async () => {
    const user = userEvent.setup()
    renderWithProvider(
      <StepScreen
        stepId="goal"
        isEdit={false}
        fromResult={false}
        showIncompleteNotice={false}
      />,
    )

    const heading = await screen.findByRole("heading", {
      name: /what are you trying to launch/i,
    })
    expect(document.activeElement).toBe(heading)

    const radio = screen.getByRole("radio", {
      name: /single landing page/i,
    })
    await user.click(radio)
    expect((radio as HTMLInputElement).checked).toBe(true)

    await user.click(screen.getByRole("button", { name: /^continue$/i }))
    expect(router.push).toHaveBeenCalledWith("/estimate/timeline", {
      scroll: false,
    })

    await waitFor(() => {
      const stored = JSON.parse(
        window.sessionStorage.getItem(ESTIMATOR_STORAGE_KEY) ?? "{}",
      )
      expect(stored.answers.goal).toBe("landing-page")
    })
  })

  it("redirects to the first unanswered question", async () => {
    renderWithProvider(
      <StepScreen
        stepId="deliverables"
        isEdit={false}
        fromResult={false}
        showIncompleteNotice={false}
      />,
    )

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledWith(
        "/estimate/goal?notice=incomplete",
      )
    })
  })

  it("updates in edit mode and returns to the result", async () => {
    seedState()
    const user = userEvent.setup()
    renderWithProvider(
      <StepScreen
        stepId="goal"
        isEdit
        fromResult
        showIncompleteNotice={false}
      />,
    )

    const radio = await screen.findByRole("radio", {
      name: /web app with accounts/i,
    })
    await user.click(radio)
    await user.click(
      screen.getByRole("button", { name: /update estimate/i }),
    )
    expect(router.push).toHaveBeenCalledWith("/estimate/result")
  })
})

describe("EstimateResult", () => {
  it("shows the range, edit links, and resets on start over", async () => {
    seedState()
    const user = userEvent.setup()
    renderWithProvider(<EstimateResult />)

    const heading = await screen.findByRole("heading", {
      name: /a planning range for your project/i,
    })
    expect(document.activeElement).toBe(heading)
    expect(screen.getAllByText(/150,000/).length).toBeGreaterThan(0)

    const editLink = screen.getByRole("link", { name: /edit goal/i })
    expect(editLink.getAttribute("href")).toBe(
      "/estimate/goal?edit=1&from=result",
    )

    await user.click(screen.getByRole("button", { name: /start over/i }))
    await user.click(screen.getByRole("button", { name: /yes, start over/i }))
    expect(router.replace).toHaveBeenCalledWith("/estimate/goal")

    await waitFor(() => {
      const stored = JSON.parse(
        window.sessionStorage.getItem(ESTIMATOR_STORAGE_KEY) ?? "{}",
      )
      expect(stored.answers).toEqual({})
    })
  })
})

describe("QuoteRequestForm", () => {
  it("blocks submission and focuses the first invalid field", async () => {
    seedState()
    const user = userEvent.setup()
    renderWithProvider(<QuoteRequestForm />)

    await screen.findByRole("heading", {
      name: /request a precise quote/i,
    })
    await user.click(
      screen.getByRole("button", { name: /request my quote/i }),
    )

    expect(await screen.findByText("Enter your name.")).toBeTruthy()
    expect(screen.getByText("Enter your email address.")).toBeTruthy()
    expect(document.activeElement?.getAttribute("name")).toBe("name")
  })
})

describe("ConfirmationScreen", () => {
  it("explains when this tab has no receipt", async () => {
    renderWithProvider(<ConfirmationScreen />)

    await screen.findByRole("heading", { name: /no request in this tab/i })
    expect(
      screen.getByRole("link", { name: /start the request/i }).getAttribute("href"),
    ).toBe("/estimate/request")
  })

  it("ignores a malformed receipt instead of crashing", async () => {
    seedState({ receipt: { ...receipt, answers: [null] } })
    renderWithProvider(<ConfirmationScreen />)

    await screen.findByRole("heading", { name: /no request in this tab/i })
  })

  it("renders the receipt without sending again", async () => {
    seedState({ receipt })
    renderWithProvider(<ConfirmationScreen />)

    const heading = await screen.findByRole("heading", {
      name: /your brief is with the studio/i,
    })
    expect(document.activeElement).toBe(heading)
    expect(screen.getByText("ABCDEF12")).toBeTruthy()
    expect(screen.getAllByText(/aki@example\.com/).length).toBeGreaterThan(0)
    expect(
      screen.getByText(/refreshing does not send a second request/i),
    ).toBeTruthy()
    expect(router.replace).not.toHaveBeenCalled()
  })
})
