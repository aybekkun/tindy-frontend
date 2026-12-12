import { useEffect, useRef } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { createFileRoute, Link } from "@tanstack/react-router"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { z } from "zod"

import { Seo } from "@/components/shared/seo"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { resolveAssetUrl, resolveSiteUrl } from "@/config/env"
import { CourseDetails } from "@/features/courses/components/course-details"
import { useTranslation } from "@/hooks/use-translation"
import {
  getCourseBySlugOptions,
  getCourseBySlugQueryKey,
  getPaymeOrderStatusOptions,
  listMyEnrolledCoursesQueryKey,
} from "@/lib/api/generated/@tanstack/react-query.gen"
import { normalizeApiError } from "@/lib/api-client"
import { LANG_OPTIONS } from "@/lib/i18n"
import { useAuthStore } from "@/stores/auth-store"
import { getPayablePrice } from "@/utils/format"

const courseSearchSchema = z.object({
  payment: z.string().optional().catch(undefined),
  orderId: z.string().uuid().optional().catch(undefined),
})

export const Route = createFileRoute("/_public/courses/$slug")({
  validateSearch: (search) => courseSearchSchema.parse(search),
  loader: ({ context, params }) =>
    context.queryClient
      .ensureQueryData({
        ...getCourseBySlugOptions({ path: { slug: params.slug } }),
        retry: false,
      })
      .catch(() => undefined),
  component: CourseDetailPage,
})

function CourseDetailPage() {
  const { t, currentLang } = useTranslation()
  const { slug } = Route.useParams()
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const queryClient = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const handledOrderRef = useRef<string | null>(null)
  const pollCountRef = useRef(0)

  const courseQuery = useQuery({
    ...getCourseBySlugOptions({ path: { slug } }),
    retry: false,
  })

  const shouldPollPayme =
    search.payment === "payme" && Boolean(search.orderId) && Boolean(user)

  const orderStatusQuery = useQuery({
    ...getPaymeOrderStatusOptions({
      path: { orderId: search.orderId ?? "" },
    }),
    enabled: shouldPollPayme,
    retry: false,
    refetchInterval: (query) => {
      const status = query.state.data?.data?.status
      if (status !== "PENDING") return false
      if (pollCountRef.current >= 15) return false
      pollCountRef.current += 1
      return 2000
    },
  })

  useEffect(() => {
    pollCountRef.current = 0
  }, [search.orderId])

  useEffect(() => {
    const order = orderStatusQuery.data?.data
    if (!order || handledOrderRef.current === order.orderId) return

    if (order.status === "PAID") {
      handledOrderRef.current = order.orderId
      void queryClient.invalidateQueries({
        queryKey: getCourseBySlugQueryKey({ path: { slug } }),
      })
      void queryClient.invalidateQueries({
        queryKey: listMyEnrolledCoursesQueryKey(),
      })
      toast.success(t("purchase.returnSuccess"))
      void navigate({ search: {}, replace: true })
    } else if (order.status === "CANCELED" || order.status === "FAILED") {
      handledOrderRef.current = order.orderId
      toast.error(t("purchase.returnCanceled"))
      void navigate({ search: {}, replace: true })
    }
  }, [orderStatusQuery.data, queryClient, slug, t, navigate])

  const course = courseQuery.data?.data

  if (courseQuery.isPending) {
    return (
      <div className="page-container py-10">
        <Seo
          title={t("course.detail.loadingTitle")}
          canonicalPath={`/courses/${slug}`}
        />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[380px_minmax(0,1fr)] lg:gap-12">
          <Skeleton className="h-[460px] w-full rounded-3xl" />
          <div className="space-y-4">
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-64 w-full rounded-3xl" />
          </div>
        </div>
      </div>
    )
  }

  if (courseQuery.isError || !course) {
    const err = normalizeApiError(courseQuery.error)
    return (
      <div className="page-container py-20 text-center">
        <Seo title={t("course.detail.notFoundTitle")} noIndex />
        <h1 className="font-display text-2xl font-medium">
          {t("course.detail.notFoundTitle")}
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">{err.message}</p>
        <Button className="mt-6" asChild>
          <Link to="/courses">{t("course.detail.backToCatalog")}</Link>
        </Button>
      </div>
    )
  }

  const payable = getPayablePrice(course.price, course.discountPrice)
  const courseUrl = resolveSiteUrl(`/courses/${course.slug}`)
  const courseImage = course.thumbnailUrl
    ? resolveAssetUrl(course.thumbnailUrl)
    : undefined
  const courseDescription =
    course.shortDescription ||
    t("course.detail.fallbackDescription", { title: course.title })
  const htmlLang =
    LANG_OPTIONS.find((item) => item.code === currentLang)?.htmlLang ?? "ru"

  return (
    <>
      <Seo
        title={course.title}
        description={courseDescription}
        canonicalPath={`/courses/${course.slug}`}
        image={courseImage}
        imageAlt={course.title}
        type="article"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "Course",
            name: course.title,
            description: courseDescription,
            url: courseUrl,
            ...(courseImage ? { image: resolveSiteUrl(courseImage) } : {}),
            inLanguage: htmlLang,
            provider: {
              "@type": "EducationalOrganization",
              name: "Tindy",
              url: resolveSiteUrl("/"),
            },
            hasCourseInstance: {
              "@type": "CourseInstance",
              courseMode: "online",
              instructor: {
                "@type": "Person",
                name: course.teacher.fullName,
              },
            },
            offers: {
              "@type": "Offer",
              price: payable,
              priceCurrency: course.currency || "UZS",
              availability: "https://schema.org/InStock",
              url: courseUrl,
            },
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: t("header.home"),
                item: resolveSiteUrl("/"),
              },
              {
                "@type": "ListItem",
                position: 2,
                name: t("header.courses"),
                item: resolveSiteUrl("/courses"),
              },
              {
                "@type": "ListItem",
                position: 3,
                name: course.title,
                item: courseUrl,
              },
            ],
          },
        ]}
      />
      <CourseDetails course={course} />
      {shouldPollPayme && orderStatusQuery.data?.data?.status === "PENDING" && (
        <div
          role="status"
          className="fixed right-4 bottom-4 z-50 flex items-center gap-2.5 rounded-2xl border border-border bg-card px-4 py-3 text-sm shadow-lg"
        >
          <Loader2 className="size-4 shrink-0 animate-spin text-brand" />
          <span>{t("purchase.returnPending")}</span>
        </div>
      )}
    </>
  )
}
