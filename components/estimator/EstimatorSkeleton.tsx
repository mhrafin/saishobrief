import { LoaderCircle } from "lucide-react"

export default function EstimatorSkeleton({
  label = "Loading your estimator…",
}: {
  label?: string
}) {
  return (
    <main className="flex min-h-[calc(100dvh_-_4rem)] items-start justify-center bg-background-1base px-6 py-12">
      <div
        role="status"
        aria-live="polite"
        className="flex w-full max-w-[780px] items-center gap-3 rounded-xl bg-white p-6 text-sm text-text-muted shadow-xs"
      >
        <LoaderCircle
          aria-hidden="true"
          className="size-4 animate-spin motion-reduce:animate-none"
        />
        {label}
      </div>
    </main>
  )
}
