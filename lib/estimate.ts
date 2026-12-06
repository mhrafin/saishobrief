import type { Band, Option } from "../config/types"
import { bands } from "../config/types"

export function estimate(selected: readonly Option[]): Band | null {
  const total = selected.reduce((sum, option) => sum + option.score, 0)

  let match: Band | null = null
  for (const band of bands) {
    if (band.minScore <= total) match = band
  }

  return match
}
