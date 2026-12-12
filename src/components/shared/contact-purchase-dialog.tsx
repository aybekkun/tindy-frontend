import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Link } from "@tanstack/react-router"
import {
  CheckCircle2,
  CreditCard,
  Loader2,
  LogIn,
  Phone,
  Send,
  Sparkles,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useTranslation } from "@/hooks/use-translation"
import {
  createPaymeCheckoutMutation,
  getCourseBySlugQueryKey,
  getSiteSettingsOptions,
  listMyEnrolledCoursesQueryKey,
} from "@/lib/api/generated/@tanstack/react-query.gen"
import { normalizeApiError } from "@/lib/api-client"
import { useAuthStore } from "@/stores/auth-store"
import { buildTelegramSupportUrl, formatUzs } from "@/utils/format"

interface ContactPurchaseDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  courseId?: string
  courseSlug?: string
  courseTitle: string
  price?: number | null
  discountPrice?: number | null
}

export function ContactPurchaseDialog({
  open,
  onOpenChange,
  courseId,
  courseSlug,
  courseTitle,
  price,
  discountPrice,
}: ContactPurchaseDialogProps) {
  const { t, currentLang } = useTranslation()
  const queryClient = useQueryClient()
  const user = useAuthStore((s) => s.user)

  const settingsQuery = useQuery({
    ...getSiteSettingsOptions(),
    staleTime: 5 * 60 * 1000,
  })

  const checkoutMutation = useMutation({
    ...createPaymeCheckoutMutation(),
    onSuccess: async (res) => {
      const data = res.data
      if (data.enrolledImmediately) {
        if (courseSlug) {
          await queryClient.invalidateQueries({
            queryKey: getCourseBySlugQueryKey({ path: { slug: courseSlug } }),
          })
        }
        await queryClient.invalidateQueries({
          queryKey: listMyEnrolledCoursesQueryKey(),
        })
        toast.success(t("purchase.freeSuccess"))
        onOpenChange(false)
        return
      }

      if (data.payUrl) {
        window.location.assign(data.payUrl)
        return
      }

      toast.error(t("purchase.checkoutError"))
    },
    onError: (error) => {
      const normalized = normalizeApiError(error)
      toast.error(normalized.message || t("purchase.checkoutError"))
    },
  })

  const settings = settingsQuery.data?.data
  const supportPhone = settings?.supportPhone ?? "+998 91 380 96 26"
  const supportTelegram = settings?.supportTelegram ?? "https://t.me/aybekkun"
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
  const isFreeCourse = payable === 0
  const canCheckoutOnline =
    Boolean(courseId) && (isFreeCourse || (settings?.paymeEnabled ?? true))
  const loginRedirect = courseSlug
    ? `/courses/${courseSlug}`
    : typeof window !== "undefined"
      ? window.location.pathname
      : "/courses"
  const phoneHref = `tel:${supportPhone.replace(/[^\d+]/g, "")}`
  const telegramHref = buildTelegramSupportUrl(
    supportTelegram,
    t("purchase.prefill", { title: courseTitle })
  )

  const handlePaymeCheckout = () => {
    if (!courseId || checkoutMutation.isPending) return
    checkoutMutation.mutate({
      body: {
        courseId,
        lang: currentLang === "ru" ? "ru" : "uz",
      },
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl border-border p-6 sm:max-w-md sm:p-7">
        <DialogHeader>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand">
            <Sparkles className="size-3.5" />
            {t("purchase.badge")}
          </span>
          <DialogTitle className="mt-2 font-display text-xl font-medium tracking-tight">
            {courseTitle}
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed">
            {t("purchase.description")}
          </DialogDescription>
        </DialogHeader>

        {payable !== null && hasPrice && (
          <div className="rounded-2xl border border-border bg-secondary/50 p-4">
            <p className="text-xs text-muted-foreground">
              {t("purchase.priceLabel")}
            </p>
            <div className="mt-1 flex items-baseline gap-2.5">
              <span className="font-display text-2xl font-medium tabular-nums">
                {formatUzs(payable, currentLang)}
              </span>
              {hasDiscount && (
                <s className="text-sm text-muted-foreground tabular-nums">
                  {formatUzs(price, currentLang)}
                </s>
              )}
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-xs text-success">
              <CheckCircle2 className="size-3.5 shrink-0" />
              {t("purchase.certificateNote")}
            </p>
          </div>
        )}

        {canCheckoutOnline ? (
          <>
            <div className="flex flex-col gap-2.5">
              {!user ? (
                <Button size="lg" className="w-full" asChild>
                  <Link
                    to="/login"
                    search={{ redirect: loginRedirect }}
                    onClick={() => onOpenChange(false)}
                  >
                    <LogIn />
                    {isFreeCourse
                      ? t("purchase.freeLoginCta")
                      : t("purchase.paymeLoginCta")}
                  </Link>
                </Button>
              ) : (
                <Button
                  size="lg"
                  className="w-full"
                  disabled={checkoutMutation.isPending}
                  onClick={handlePaymeCheckout}
                >
                  {checkoutMutation.isPending ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <CreditCard />
                  )}
                  {checkoutMutation.isPending
                    ? t("purchase.paymeLoading")
                    : isFreeCourse
                      ? t("purchase.freeCta")
                      : t("purchase.paymeCta")}
                </Button>
              )}
            </div>

            <div className="relative flex items-center py-0.5">
              <span className="h-px flex-1 bg-border" />
              <span className="px-3 text-xs text-muted-foreground">
                {t("purchase.orContactManager")}
              </span>
              <span className="h-px flex-1 bg-border" />
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Button size="sm" variant="outline" className="w-full" asChild>
                <a href={phoneHref}>
                  <Phone />
                  {supportPhone}
                </a>
              </Button>
              <Button size="sm" variant="outline" className="w-full" asChild>
                <a
                  href={telegramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Send />
                  {t("purchase.telegramCta")}
                </a>
              </Button>
            </div>

            <p className="text-center text-xs text-muted-foreground">
              {t("purchase.paymeSecureNote")}
            </p>
          </>
        ) : (
          <>
            <div className="flex flex-col gap-2.5">
              <Button size="lg" className="w-full" asChild>
                <a href={phoneHref}>
                  <Phone />
                  {t("purchase.callCta", { phone: supportPhone })}
                </a>
              </Button>
              <Button size="lg" variant="outline" className="w-full" asChild>
                <a
                  href={telegramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Send />
                  {t("purchase.telegramCta")}
                </a>
              </Button>
            </div>

            <p className="text-center text-xs text-muted-foreground">
              {t("purchase.paymeNote")}
            </p>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
