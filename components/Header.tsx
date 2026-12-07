import Link from "next/link"

export default function Header() {
  return (
    <header className="flex h-16 items-center justify-center bg-background-2raised px-4 sm:px-8">
      <h1 className="min-w-0 max-w-full truncate font-display text-lg leading-6 font-semibold tracking-tight text-text-strong sm:text-display sm:leading-tight sm:tracking-[0.24px]">
        <Link
          href="/"
          className="inline-flex min-h-11 max-w-full items-center truncate rounded-lg px-2 transition-colors duration-150 hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand motion-reduce:transition-none"
        >
          Interactive Project Estimator
        </Link>
      </h1>
    </header>
  )
}
