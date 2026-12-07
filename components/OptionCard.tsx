"use client"

import { Check, Clock } from "lucide-react"
import { useId } from "react"
import type { Option } from "../config/types"

export type OptionCardProps = {
  option: Option
  /** Radio group name shared by every option in the current question. */
  name: string
  selected: boolean
  onSelect: (option: Option) => void
}

export default function OptionCard({
  option,
  name,
  selected,
  onSelect,
}: OptionCardProps) {
  const inputId = useId()
  const titleId = `${inputId}-title`
  const descriptionId = `${inputId}-description`
  const metaId = `${inputId}-meta`
  const pills = option.pills ?? []
  const hasDuration = option.durationKind !== "none"
  const hasMeta = pills.length > 0 || hasDuration
  const durationLabel =
    option.durationKind === "build"
      ? "Build time: "
      : option.durationKind === "prep"
        ? "Prep time: "
        : ""

  return (
    <label htmlFor={inputId} className="block w-full cursor-pointer">
      <input
        id={inputId}
        type="radio"
        name={name}
        value={option.id}
        checked={selected}
        onChange={() => onSelect(option)}
        aria-labelledby={titleId}
        aria-describedby={
          hasMeta ? `${descriptionId} ${metaId}` : descriptionId
        }
        className="peer sr-only"
      />

      <span
        className={`relative flex h-full w-full flex-col overflow-hidden rounded-xl p-5 shadow-xs ring-1 transition-[background-color,box-shadow] duration-150 ease-out peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand motion-reduce:transition-none sm:min-h-54 ${
          selected
            ? "bg-background-2raised ring-brand/40"
            : "bg-white ring-transparent hover:bg-background-2raised/60 hover:shadow-sm hover:ring-background-3overlay active:bg-background-2raised"
        }`}
      >
        {selected && (
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-1 bg-brand"
          />
        )}

        <span className="flex flex-1 flex-col gap-1.5">
          <span className="flex items-start justify-between gap-3">
            <span
              id={titleId}
              className="block text-pretty font-display text-lg leading-6 font-medium text-text-strong"
            >
              {option.name}
            </span>
            {selected && (
              <span
                aria-hidden="true"
                className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand text-white"
              >
                <Check className="size-3" strokeWidth={3} />
              </span>
            )}
          </span>
          <span
            id={descriptionId}
            className="block text-pretty text-sm leading-[1.625] text-text-muted"
          >
            {option.description}
          </span>
        </span>

        {hasMeta && (
          <span
            id={metaId}
            className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-background-3overlay py-1.5"
          >
            {pills.length > 0 && (
              <span className="flex flex-wrap items-center gap-1">
                {pills.map((pill, index) => (
                  <span
                    key={`${pill}-${index}`}
                    className={`inline-flex h-5 items-center rounded px-1.5 text-xs leading-4 font-semibold tracking-[0.02em] ${
                      selected
                        ? "bg-brand-soft/60 text-text-strong"
                        : "bg-background-3overlay/60 text-text-muted"
                    }`}
                  >
                    {pill}
                  </span>
                ))}
              </span>
            )}

            {hasDuration && (
              <span className="ml-auto inline-flex shrink-0 items-center gap-1 text-xs leading-[1.5] text-text-weak">
                <Clock
                  aria-hidden="true"
                  className={`size-3.5 shrink-0 ${
                    selected ? "text-brand/80" : "text-text-muted"
                  }`}
                />
                <span className="sr-only">{durationLabel}</span>
                <span className="whitespace-nowrap">{option.duration}</span>
              </span>
            )}
          </span>
        )}
      </span>
    </label>
  )
}
