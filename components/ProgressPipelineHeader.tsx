import { Check } from "lucide-react";
import { questions } from "../config/types";

export type ProgressPipelineHeaderProps = {
  currentStep: number;
  phaseTitle?: string;
  steps?: string[];
};

// Steps follow data/questions.json; pass `steps` only for a non-question flow.
const DEFAULT_STEPS = questions.map((question) => question.label);

export default function ProgressPipelineHeader({
  currentStep,
  phaseTitle,
  steps = DEFAULT_STEPS,
}: ProgressPipelineHeaderProps) {
  if (steps.length === 0) return null;

  const requestedStep = Number.isFinite(currentStep)
    ? Math.trunc(currentStep)
    : 1;
  const activeStep = Math.min(Math.max(requestedStep, 1), steps.length);
  const progress = (activeStep / steps.length) * 100;

  return (
    <section
      aria-label="Estimator progress"
      className="mx-auto flex w-full max-w-[780px] flex-col gap-3 rounded-xl bg-white p-5 shadow-xs"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-flex h-4.5 shrink-0 items-center justify-center rounded-full bg-brand px-2 text-[11px] leading-3.5 font-bold tracking-wider text-white"
          >
            Stage {String(activeStep).padStart(2, "0")}
          </span>
          <p className="truncate text-xs leading-4 font-semibold tracking-tight text-text-strong">
            {phaseTitle ?? steps[activeStep - 1]}
          </p>
        </div>
        <p
          aria-live="polite"
          className="shrink-0 text-xs leading-4 font-semibold tracking-[0.02em] text-text-muted"
        >
          Step {activeStep} of {steps.length}
        </p>
      </div>

      <div
        role="progressbar"
        aria-label="Step progress"
        aria-valuemin={0}
        aria-valuemax={steps.length}
        aria-valuenow={activeStep}
        aria-valuetext={`Step ${activeStep} of ${steps.length}`}
        className="h-1.5 w-full overflow-hidden rounded-full bg-background-3overlay"
      >
        <div
          className="h-full rounded-full bg-text-strong transition-[width] duration-300 ease-out motion-reduce:transition-none"
          style={{ width: `${progress}%` }}
        />
      </div>

      <ol className="flex gap-2 pt-1">
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isComplete = stepNumber < activeStep;
          const isCurrent = stepNumber === activeStep;

          return (
            <li
              key={`${stepNumber}-${step}`}
              aria-current={isCurrent ? "step" : undefined}
              className="flex min-w-0 flex-1 items-center gap-1"
            >
              <span
                aria-hidden="true"
                className={`flex size-4 shrink-0 items-center justify-center rounded-full text-[11px] leading-none font-bold tracking-wider ${
                  isComplete
                    ? "bg-text-strong text-white"
                    : isCurrent
                      ? "bg-brand text-white"
                      : "bg-background-3overlay text-text-muted"
                }`}
              >
                {isComplete ? (
                  <Check className="size-2" strokeWidth={3.5} />
                ) : (
                  stepNumber
                )}
              </span>
              <span
                className={`truncate text-xs leading-4 tracking-[0.02em] ${
                  isCurrent
                    ? "font-bold text-text-strong"
                    : isComplete
                      ? "font-semibold text-text-strong"
                      : "font-semibold text-text-muted"
                }`}
              >
                {isComplete && <span className="sr-only">Completed: </span>}
                {step}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
