import { useQuery } from "@tanstack/react-query"
import { createFileRoute, Link } from "@tanstack/react-router"

import { Seo } from "@/components/shared/seo"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { resolveAssetUrl, resolveSiteUrl } from "@/config/env"
import { CourseDetails } from "@/features/courses/components/course-details"
import { getCourseBySlugOptions } from "@/lib/api/generated/@tanstack/react-query.gen"
import { normalizeApiError } from "@/lib/api-client"
import { getPayablePrice } from "@/utils/format"

export const Route = createFileRoute("/_public/courses/$slug")({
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
  const { slug } = Route.useParams()

  const courseQuery = useQuery({
    ...getCourseBySlugOptions({ path: { slug } }),
    retry: false,
  })

  const course = courseQuery.data?.data

  if (courseQuery.isPending) {
    return (
      <div className="page-container py-10">
        <Seo title="Загрузка курса" canonicalPath={`/courses/${slug}`} />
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
        <Seo title="Курс не найден" noIndex />
        <h1 className="font-display text-2xl font-medium">Курс не найден</h1>
        <p className="mt-3 text-sm text-muted-foreground">{err.message}</p>
        <Button className="mt-6" asChild>
          <Link to="/courses">Вернуться в каталог</Link>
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
    `Видеокурс «${course.title}» на Tindy: пошаговые уроки, конспекты, тесты и именной QR-сертификат.`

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
            inLanguage: "ru",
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
                name: "Главная",
                item: resolveSiteUrl("/"),
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "Курсы",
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
    </>
  )
}
