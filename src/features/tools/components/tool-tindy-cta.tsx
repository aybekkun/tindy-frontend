import { useQuery } from "@tanstack/react-query"
import { Link } from "@tanstack/react-router"
import { BookOpen, Send } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  getToolsCatalogCopy,
  type ToolCtaVariant,
} from "@/features/tools/i18n/catalog"
import { useTranslation } from "@/hooks/use-translation"
import { getSiteSettingsOptions } from "@/lib/api/generated/@tanstack/react-query.gen"

interface ToolTindyCtaProps {
  variant: ToolCtaVariant
}

export function ToolTindyCta({ variant }: ToolTindyCtaProps) {
  const { currentLang } = useTranslation()
  const copy = getToolsCatalogCopy(currentLang)
  const content = copy.cta.variants[variant]

  const settingsQuery = useQuery({
    ...getSiteSettingsOptions(),
    staleTime: 5 * 60 * 1000,
  })
  const supportTelegram =
    settingsQuery.data?.data?.supportTelegram ?? "https://t.me/aybekkun"

  return (
    <aside className="flex flex-col justify-between gap-6 rounded-3xl border border-border bg-card p-6 shadow-[var(--shadow-card)] sm:p-8 lg:flex-row lg:items-center">
      <div className="space-y-2">
        <h2 className="font-display text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          {content.title}
        </h2>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {content.description}
        </p>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-3">
        <Button asChild size="lg">
          <Link to="/courses">
            <BookOpen className="size-4" aria-hidden="true" />
            <span>{copy.cta.coursesButton}</span>
          </Link>
        </Button>

        <Button asChild variant="outline" size="lg">
          <a
            href={supportTelegram}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Send className="size-4" aria-hidden="true" />
            <span>{copy.cta.telegramButton}</span>
          </a>
        </Button>
      </div>
    </aside>
  )
}
