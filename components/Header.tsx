import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default function Header() {
  return (
    <header className="flex h-16 items-center justify-between gap-3 bg-background-2raised px-4 sm:px-8">
      <Link
        href="/"
        className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg px-2 text-sm leading-5 font-semibold text-text-weak transition-colors duration-150 hover:bg-background-1base hover:text-text-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand motion-reduce:transition-none"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Home
      </Link>
      <h1 className="min-w-0 truncate text-right font-display text-lg leading-6 font-semibold tracking-tight text-text-strong sm:text-display sm:leading-tight sm:tracking-[0.24px]">
        Interactive Project Estimator
      </h1>
    </header>
  )
}
