import { formatCostRange, formatWeeksRange } from "../../format"
import type { EmailBrief, RenderedEmail } from "./types"

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
}

export function renderBrief(brief: EmailBrief): RenderedEmail {
  const cost = formatCostRange(brief.estimate.cost)
  const timeline = formatWeeksRange(brief.estimate.weeks)
  const received = `${new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(brief.createdAt)} UTC`

  const answerLines = brief.answers
    .map((answer) => `${answer.questionLabel}: ${answer.optionName}`)
    .join("\n")

  const subject = `New quote request — ${brief.name.replace(/[\r\n]+/g, " ")} — ${cost}`

  const text = [
    "New quote request",
    "",
    `Name: ${brief.name}`,
    `Email: ${brief.email}`,
    `Message: ${brief.message || "—"}`,
    "",
    `Estimated cost: ${cost}`,
    `Estimated timeline: ${timeline}`,
    "",
    "Answers",
    answerLines,
    "",
    `Request ID: ${brief.leadId}`,
    `Received: ${received}`,
  ].join("\n")

  const answerRows = brief.answers
    .map(
      (answer) =>
        `<tr><th align="left" style="padding:6px 12px 6px 0;color:#5b5f65;font-weight:600">${escapeHtml(
          answer.questionLabel,
        )}</th><td style="padding:6px 0">${escapeHtml(
          answer.optionName,
        )}</td></tr>`,
    )
    .join("")

  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#f9f9fd;color:#142d25;font-family:Arial,sans-serif;line-height:1.5">
    <div style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:12px;padding:24px">
      <h1 style="margin:0 0 16px;font-size:22px">New quote request</h1>
      <p style="margin:0 0 8px"><strong>Name:</strong> ${escapeHtml(brief.name)}</p>
      <p style="margin:0 0 8px"><strong>Email:</strong> ${escapeHtml(brief.email)}</p>
      <p style="margin:0 0 20px"><strong>Message:</strong><br />${escapeHtml(
        brief.message || "—",
      ).replaceAll("\n", "<br />")}</p>
      <div style="margin:0 0 20px;padding:16px;background:#f3f3f7;border-radius:8px">
        <p style="margin:0 0 6px"><strong>Estimated cost:</strong> ${escapeHtml(cost)}</p>
        <p style="margin:0"><strong>Estimated timeline:</strong> ${escapeHtml(timeline)}</p>
      </div>
      <h2 style="margin:0 0 8px;font-size:16px">Answers</h2>
      <table style="border-collapse:collapse;font-size:14px">${answerRows}</table>
      <p style="margin:24px 0 0;color:#5b5f65;font-size:12px">Request ID: ${escapeHtml(
        brief.leadId,
      )}<br />Received: ${escapeHtml(received)}</p>
    </div>
  </body>
</html>`

  return { subject, text, html }
}
