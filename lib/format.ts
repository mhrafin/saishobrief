import { siteConfig } from "../config/site"

const currencyFormatter = new Intl.NumberFormat(siteConfig.locale, {
  style: "currency",
  currency: siteConfig.currency,
  maximumFractionDigits: 0,
})

export function formatCurrency(value: number) {
  return currencyFormatter.format(value)
}

export function formatCostRange(range: { min: number; max: number }) {
  return `${formatCurrency(range.min)}–${formatCurrency(range.max)}`
}

export function formatWeeksRange(range: { min: number; max: number }) {
  if (range.min === range.max) {
    return `${range.min} ${range.min === 1 ? "week" : "weeks"}`
  }

  return `${range.min}–${range.max} weeks`
}

export function formatEstimateSummary(estimate: {
  cost: { min: number; max: number }
  weeks: { min: number; max: number }
}) {
  return `${formatCostRange(estimate.cost)} and ${formatWeeksRange(estimate.weeks)}`
}
