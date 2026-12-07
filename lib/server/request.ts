import "server-only"

import { headers } from "next/headers"

export async function getClientIp() {
  const headerList = await headers()
  const forwarded =
    headerList.get("x-vercel-forwarded-for") ??
    headerList.get("x-forwarded-for") ??
    headerList.get("x-real-ip")

  const first = forwarded?.split(",")[0]?.trim()
  return first && first.length <= 64 ? first : "unknown"
}
