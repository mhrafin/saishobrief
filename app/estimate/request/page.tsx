import type { Metadata } from "next"
import QuoteRequestForm from "../../../components/estimator/QuoteRequestForm"

export const metadata: Metadata = {
  title: "Request a quote",
}

export default function QuoteRequestPage() {
  return <QuoteRequestForm />
}
