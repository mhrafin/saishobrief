import type { Metadata } from "next"
import EstimateResult from "../../../components/estimator/EstimateResult"

export const metadata: Metadata = {
  title: "Your estimate",
}

export default function EstimateResultPage() {
  return <EstimateResult />
}
