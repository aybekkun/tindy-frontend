import { ArrowLeftIcon } from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { useTranslation } from "@/hooks/use-translation"

export type PageHeaderProps = {
  title: React.ReactNode
  description?: React.ReactNode
  extra?: React.ReactNode
  onBack?: () => void
  children?: React.ReactNode
}

/**
 * Стандартный заголовок страницы и опциональный контейнер содержимого.
 */
export function PageHeader({
  title,
  description,
  extra,
  onBack,
  children,
}: PageHeaderProps) {
  const { t } = useTranslation()
  const headerContent = (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-center gap-2">
          {onBack ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={onBack}
              aria-label={t("common.back")}
            >
              <ArrowLeftIcon />
            </Button>
          ) : null}
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        </div>
        {description ? (
          <p className="text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {extra ? <div className="flex items-center gap-2">{extra}</div> : null}
    </header>
  )

  if (!children) {
    return headerContent
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      {headerContent}
      <div>{children}</div>
    </div>
  )
}
