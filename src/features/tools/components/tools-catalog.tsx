import { Link } from "@tanstack/react-router"
import { ArrowRight } from "lucide-react"

import { ToolBadgeStrip } from "@/features/tools/components/tool-badge-strip"
import { ToolTindyCta } from "@/features/tools/components/tool-tindy-cta"
import { getToolsRegistry } from "@/features/tools/config/tools-registry"
import { getToolsCatalogCopy } from "@/features/tools/i18n/catalog"
import { useTranslation } from "@/hooks/use-translation"

export function ToolsCatalog() {
  const { currentLang } = useTranslation()
  const copy = getToolsCatalogCopy(currentLang)
  const tools = getToolsRegistry(currentLang)

  return (
    <main className="page-container space-y-8 py-8 pb-16 sm:space-y-10 sm:py-12 sm:pb-24">
      <header className="space-y-4 border-b border-border pb-8">
        <div className="space-y-3">
          <h1
            id="tools-heading"
            className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-display-lg"
          >
            {copy.heading}
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {copy.subtitle}
          </p>
        </div>
      </header>

      <section aria-labelledby="tools-heading" className="space-y-4">
        {tools.map((tool) => (
          <Link
            key={tool.slug}
            to={tool.to}
            className="group flex flex-col justify-between gap-6 rounded-3xl border border-border bg-card p-6 shadow-[var(--shadow-card)] transition-all hover:border-brand/40 hover:shadow-[var(--shadow-card-hover)] sm:p-8 md:flex-row md:items-center"
          >
            <div className="min-w-0 space-y-3">
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <h2 className="font-display text-xl font-semibold tracking-tight text-foreground transition-colors group-hover:text-brand sm:text-2xl">
                  {tool.title}
                </h2>
                <span className="inline-flex items-center rounded-full bg-brand-soft px-3 py-0.5 text-xs font-medium text-brand">
                  {copy.localBadge}
                </span>
                <span className="text-sm text-muted-foreground">
                  {tool.category}
                </span>
                <ArrowRight
                  className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
                  aria-hidden="true"
                />
              </div>

              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                {tool.shortDescription}
              </p>
            </div>

            <ToolBadgeStrip
              badges={tool.badges}
              label={copy.capabilitiesLabel(tool.title)}
            />
          </Link>
        ))}
      </section>

      <ToolTindyCta variant="catalog" />
    </main>
  )
}
