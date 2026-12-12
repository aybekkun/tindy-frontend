import { Loader2Icon } from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { useTranslation } from "@/hooks/use-translation"

export type PopconfirmProps = {
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: "default" | "destructive"
  isPending?: boolean
  onConfirm: () => void | Promise<unknown>
  children: React.ReactNode
}

/**
 * Компактное подтверждение действия во всплывающем Popover.
 */
export function Popconfirm({
  title,
  description,
  confirmLabel,
  cancelLabel,
  variant = "destructive",
  isPending = false,
  onConfirm,
  children,
}: PopconfirmProps) {
  const { t } = useTranslation()
  const resolvedConfirmLabel = confirmLabel ?? t("common.delete")
  const resolvedCancelLabel = cancelLabel ?? t("common.cancel")
  const [open, setOpen] = React.useState(false)
  const [submitting, setSubmitting] = React.useState(false)
  const busy = isPending || submitting

  async function handleConfirm() {
    setSubmitting(true)
    try {
      await onConfirm()
      setOpen(false)
    } catch {
      // Ошибка отображается обработчиком вызывающей мутации
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        if (!busy) setOpen(nextOpen)
      }}
    >
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent align="end" className="w-72 gap-3 p-3.5">
        <div className="space-y-1">
          <p className="text-sm leading-snug font-medium">{title}</p>
          {description ? (
            <p className="text-xs text-muted-foreground">{description}</p>
          ) : null}
        </div>
        <div className="flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="xs"
            disabled={busy}
            onClick={() => setOpen(false)}
          >
            {resolvedCancelLabel}
          </Button>
          <Button
            type="button"
            variant={variant}
            size="xs"
            disabled={busy}
            onClick={() => void handleConfirm()}
          >
            {busy ? <Loader2Icon className="animate-spin" /> : null}
            {resolvedConfirmLabel}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
