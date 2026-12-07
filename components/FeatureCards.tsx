import { Check, DraftingCompass, Gauge, Lock, type LucideIcon } from "lucide-react";

type Feature = {
  title: string;
  description: string;
  footnote: string;
  icon: LucideIcon;
};

const FEATURES: Feature[] = [
  {
    title: "Instant Results",
    description:
      "See a cost band and realistic delivery range as soon as you finish the fourth question.",
    footnote: "Direct synthesis",
    icon: Gauge,
  },
  {
    title: "Rules-Based Guidance",
    description:
      "Built from a fixed scope and pricing table, so the same four answers always produce the same range.",
    footnote: "Consistent tiers",
    icon: DraftingCompass,
  },
  {
    title: "Zero Obligation",
    description:
      "Explore the estimate on screen with no sign-up or email gate. Ask for a precise quote only if the range works for you.",
    footnote: "No email required",
    icon: Lock,
  },
];

export default function FeatureCards() {
  return (
    <section
      aria-label="How the estimate is produced"
      className="mx-auto w-full max-w-[780px]"
    >
      <ul className="grid gap-5 md:grid-cols-3">
        {FEATURES.map(({ title, description, footnote, icon: Icon }) => (
          <li
            key={title}
            // 282px is the card height in the Penpot board; min-h so the
            // footer keeps its 32px breathing room and longer copy can grow.
            className="flex flex-col rounded-lg bg-white p-5 shadow-xs md:min-h-[282px]"
          >
            <div className="grid size-10 place-items-center rounded-lg bg-background-2raised text-text-strong">
              <Icon aria-hidden="true" className="size-5" />
            </div>
            <div className="mt-3 flex flex-1 flex-col gap-1">
              <h3 className="font-display text-lg leading-6 font-medium text-text-strong">
                {title}
              </h3>
              <p className="text-sm leading-[1.625] text-text-weak">
                {description}
              </p>
            </div>
            <p className="mt-auto flex items-center gap-1.5 pt-6 text-xs font-semibold tracking-[0.02em] text-text-strong md:pt-0">
              {footnote}
              <Check aria-hidden="true" className="size-3.5 shrink-0" />
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
