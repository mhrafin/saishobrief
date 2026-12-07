import type { Metadata } from "next"
import { EstimatorProvider } from "../../components/estimator/EstimatorProvider"

export const metadata: Metadata = {
  title: "Project Estimator",
  description:
    "Answer four questions and get an instant planning range for your project.",
}

export default function EstimateLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <EstimatorProvider>{children}</EstimatorProvider>
}
