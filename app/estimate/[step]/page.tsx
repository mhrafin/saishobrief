import type { Metadata } from "next"
import { notFound } from "next/navigation"
import StepScreen from "../../../components/estimator/StepScreen"
import { getQuestion } from "../../../lib/answers"
import { assertQuestionId } from "../../../lib/config-validation"

type StepPageProps = {
  params: Promise<{ step: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({
  params,
}: StepPageProps): Promise<Metadata> {
  const { step } = await params
  const questionId = assertQuestionId(step)

  return {
    title: questionId ? getQuestion(questionId).label : "Project Estimator",
  }
}

export default async function StepPage({
  params,
  searchParams,
}: StepPageProps) {
  const { step } = await params
  const questionId = assertQuestionId(step)
  if (!questionId) notFound()

  const query = await searchParams
  const isEdit = query.edit === "1"
  const isIncomplete = query.notice === "incomplete"
  const from = query.from === "result" ? "result" : undefined

  return (
    <StepScreen
      stepId={questionId}
      isEdit={isEdit}
      fromResult={from === "result"}
      showIncompleteNotice={isIncomplete}
    />
  )
}
