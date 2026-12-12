import { AlertTriangleIcon, RotateCwIcon } from "lucide-react"
import type { FallbackProps } from "react-error-boundary"

import { Button } from "@/components/ui/button"
import { useTranslation } from "@/hooks/use-translation"

export function MainErrorFallback({
  error,
  resetErrorBoundary,
}: FallbackProps) {
  const { t } = useTranslation()
  const message =
    error instanceof Error ? error.message : t("fallback.defaultMessage")

  return (
    <div
      role="alert"
      className="flex min-h-screen w-full flex-col items-center justify-center gap-4 bg-background p-6 text-center text-foreground"
    >
      <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <AlertTriangleIcon className="size-6" />
      </div>
      <div className="max-w-md space-y-1">
        <h1 className="text-xl font-semibold">{t("fallback.title")}</h1>
        <p className="text-sm text-muted-foreground">{message}</p>
      </div>
      <div className="flex items-center gap-2">
        <Button onClick={() => resetErrorBoundary()} variant="outline">
          <RotateCwIcon />
          {t("fallback.tryAgain")}
        </Button>
        <Button onClick={() => window.location.assign("/")}>
          {t("fallback.reloadPage")}
        </Button>
      </div>
    </div>
  )
}
