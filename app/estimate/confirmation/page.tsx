import type { Metadata } from "next"
import ConfirmationScreen from "../../../components/estimator/ConfirmationScreen"

export const metadata: Metadata = {
  title: "Request received",
}

export default function ConfirmationPage() {
  return <ConfirmationScreen />
}
