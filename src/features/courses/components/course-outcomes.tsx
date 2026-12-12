import { Check } from "lucide-react"

import { useTranslation } from "@/hooks/use-translation"

interface CourseOutcomesProps {
  outcomes: string[]
}

export function CourseOutcomes({ outcomes }: CourseOutcomesProps) {
  const { t } = useTranslation()

  if (outcomes.length === 0) return null

  return (
    <section className="mt-9 sm:mt-12">
      <h2 className="font-display text-display-md font-medium">
        {t("course.detail.outcomesTitle")}
      </h2>
      <ul className="mt-4 grid grid-cols-1 gap-x-8 gap-y-3.5 rounded-2xl border border-border bg-card p-4 shadow-card sm:mt-6 sm:grid-cols-2 sm:p-7">
        {outcomes.map((outcome, index) => (
          <li key={index} className="flex items-start gap-3">
            <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
              <Check className="size-3.5" strokeWidth={2.5} />
            </span>
            <span className="text-[15px] leading-relaxed">{outcome}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
