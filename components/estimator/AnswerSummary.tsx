import Link from "next/link"
import { Pencil } from "lucide-react"
import type { QuestionId } from "../../config/types"

export type SummaryRow = {
  questionId: QuestionId
  questionLabel: string
  optionName: string
}

export default function AnswerSummary({
  rows,
  editHref,
}: {
  rows: SummaryRow[]
  editHref?: (questionId: QuestionId) => string
}) {
  return (
    <ol className="divide-y divide-background-3overlay">
      {rows.map((row) => (
        <li
          key={row.questionId}
          className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
        >
          <div className="min-w-0">
            <p className="text-xs leading-4 font-semibold tracking-[0.04em] text-text-muted uppercase">
              {row.questionLabel}
            </p>
            <p className="text-sm leading-[1.5] font-semibold text-text-strong">
              {row.optionName}
            </p>
          </div>

          {editHref && (
            <Link
              href={editHref(row.questionId)}
              aria-label={`Edit ${row.questionLabel.toLowerCase()}`}
              className="inline-flex min-h-11 w-fit items-center gap-1.5 rounded-md px-2 py-1.5 text-xs leading-4 font-semibold text-brand transition-colors duration-150 hover:bg-brand-soft/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand motion-reduce:transition-none"
            >
              <Pencil aria-hidden="true" className="size-3.5" />
              Edit
            </Link>
          )}
        </li>
      ))}
    </ol>
  )
}
