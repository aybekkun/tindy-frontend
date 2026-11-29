import { useQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"

import { Squares } from "@/components/reactbits/squares"
import { CourseCard } from "@/components/shared/course-card"
import { Seo } from "@/components/shared/seo"
import { Skeleton } from "@/components/ui/skeleton"
import { resolveSiteUrl } from "@/config/env"
import { listCoursesOptions } from "@/lib/api/generated/@tanstack/react-query.gen"

export const Route = createFileRoute("/_public/courses/")({
  loader: ({ context }) =>
    context.queryClient
      .ensureQueryData(
        listCoursesOptions({
          query: {
            limit: 50,
          },
        })
      )
      .catch(() => undefined),
  component: CoursesCatalogPage,
})

function CoursesCatalogPage() {
  const coursesQuery = useQuery(
    listCoursesOptions({
      query: {
        limit: 50,
      },
    })
  )

  const courses = coursesQuery.data?.data ?? []

  return (
    <main className="pb-16 sm:pb-24 lg:pb-32">
      <Seo
        title="Каталог курсов"
        description="Практические видеокурсы по разработке и современным технологиям: уроки, материалы для скачивания, тесты и сертификаты с QR-верификацией."
        keywords={[
          "каталог курсов",
          "курсы программирования",
          "онлайн обучение",
          "Tindy",
        ]}
        canonicalPath="/courses"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "Каталог курсов | Tindy",
            description:
              "Практические видеокурсы с конспектами, тестами и сертификатами с QR-верификацией.",
            url: resolveSiteUrl("/courses"),
            ...(courses.length > 0
              ? {
                  mainEntity: {
                    "@type": "ItemList",
                    itemListElement: courses.map((course, index) => ({
                      "@type": "ListItem",
                      position: index + 1,
                      url: resolveSiteUrl(`/courses/${course.slug}`),
                      name: course.title,
                    })),
                  },
                }
              : {}),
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
            ],
          },
        ]}
      />
      <section className="frame-container pt-2">
        <div className="relative isolate overflow-hidden rounded-2xl border border-inverse-foreground/10 bg-inverse px-5 py-8 text-inverse-foreground sm:rounded-[1.75rem] sm:px-12 sm:py-14 lg:px-16">
          <Squares
            direction="diagonal"
            speed={0.3}
            squareSize={44}
            borderColor="rgba(148, 163, 184, 0.14)"
          />
          <div className="max-w-2xl">
            <h1 className="font-display text-[1.75rem] leading-[1.1] font-semibold tracking-tight sm:text-display-xl">
              Практические курсы по современным технологиям
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-inverse-foreground/75 sm:mt-4 sm:text-lg">
              Видеоуроки, прикреплённые материалы, интерактивные тесты и
              сертификаты с QR-верификацией.
            </p>
          </div>
        </div>
      </section>

      <section className="page-container pt-8 sm:pt-12">
        {coursesQuery.isPending ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-80 w-full rounded-2xl" />
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div className="rounded-3xl border border-border bg-card p-10 text-center">
            <p className="font-display text-lg font-medium">Курсы не найдены</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Опубликованные курсы скоро появятся в каталоге.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
