import { useQuery } from "@tanstack/react-query"
import { CheckCircle2, Phone, Send, Sparkles } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { getSiteSettingsOptions } from "@/lib/api/generated/@tanstack/react-query.gen"
import { buildTelegramSupportUrl, formatUzs } from "@/utils/format"

interface ContactPurchaseDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  courseTitle: string
  price?: number | null
  discountPrice?: number | null
}

export function ContactPurchaseDialog({
  open,
  onOpenChange,
  courseTitle,
  price,
  discountPrice,
}: ContactPurchaseDialogProps) {
  const settingsQuery = useQuery({
    ...getSiteSettingsOptions(),
    staleTime: 5 * 60 * 1000,
  })

  const settings = settingsQuery.data?.data
  const supportPhone = settings?.supportPhone ?? "+998 90 123 45 67"
  const supportTelegram = settings?.supportTelegram ?? "https://t.me/tindy_support"
  const hasPrice = typeof price === "number" && Number.isFinite(price)
  const hasDiscount =
    hasPrice &&
    typeof discountPrice === "number" &&
    discountPrice < price
  const payable = hasPrice
    ? hasDiscount && typeof discountPrice === "number"
      ? discountPrice
      : price
    : null
  const phoneHref = `tel:${supportPhone.replace(/[^\d+]/g, "")}`
  const telegramHref = buildTelegramSupportUrl(
    supportTelegram,
    `Привет! Хочу открыть доступ к курсу «${courseTitle}» на Tindy.`
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl border-border p-6 sm:max-w-md sm:p-7">
        <DialogHeader>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand">
            <Sparkles className="size-3.5" />
            Открытие доступа к курсу
          </span>
          <DialogTitle className="mt-2 font-display text-xl font-medium tracking-tight">
            {courseTitle}
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed">
            Позвони нам или напиши в Telegram, чтобы открыть полный доступ ко
            всем урокам, материалам и тестам курса.
          </DialogDescription>
        </DialogHeader>

        {payable !== null && hasPrice && (
          <div className="rounded-2xl border border-border bg-secondary/50 p-4">
            <p className="text-xs text-muted-foreground">Стоимость курса</p>
            <div className="mt-1 flex items-baseline gap-2.5">
              <span className="font-display text-2xl font-medium tabular-nums">
                {formatUzs(payable)}
              </span>
              {hasDiscount && (
                <s className="text-sm text-muted-foreground tabular-nums">
                  {formatUzs(price)}
                </s>
              )}
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-xs text-success">
              <CheckCircle2 className="size-3.5 shrink-0" />
              После прохождения курса ты получишь именной сертификат
            </p>
          </div>
        )}

        <div className="flex flex-col gap-2.5">
          <Button size="lg" className="w-full" asChild>
            <a href={phoneHref}>
              <Phone />
              Позвонить: {supportPhone}
            </a>
          </Button>
          <Button size="lg" variant="outline" className="w-full" asChild>
            <a
              href={telegramHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Send />
              Написать в Telegram
            </a>
          </Button>
        </div>

        <p className="text-center text-xs text-muted-foreground">
          Онлайн-оплата через Payme скоро появится. Сейчас доступ открывает
          администратор сразу после обращения.
        </p>
      </DialogContent>
    </Dialog>
  )
}
