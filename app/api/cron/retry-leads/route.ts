import { timingSafeEqual } from "node:crypto"
import { getServerEnv } from "../../../../lib/server/env"
import { retryPendingLeads } from "../../../../lib/server/leads"

export const dynamic = "force-dynamic"

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left)
  const rightBuffer = Buffer.from(right)

  if (leftBuffer.length !== rightBuffer.length) return false
  return timingSafeEqual(leftBuffer, rightBuffer)
}

export async function GET(request: Request) {
  try {
    const env = getServerEnv()
    const authorization = request.headers.get("authorization") ?? ""

    if (!safeEqual(authorization, `Bearer ${env.CRON_SECRET}`)) {
      return Response.json({ error: "Unauthorized" }, { status: 401 })
    }

    const result = await retryPendingLeads()
    return Response.json({ ok: true, ...result })
  } catch (error) {
    console.error("Lead retry cron failed", error)
    return Response.json(
      { ok: false, error: "Retry job failed" },
      { status: 500 },
    )
  }
}
