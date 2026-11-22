import { useQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"

import { Skeleton } from "@/components/ui/skeleton"
import { Bento } from "@/features/landing/components/bento"
import { FeaturedCourse } from "@/features/landing/components/featured-course"
import { Hero } from "@/features/landing/components/hero"
import { Manifesto } from "@/features/landing/components/manifesto"
import { PopularCourses } from "@/features/landing/components/popular-courses"
import { TelegramCta } from "@/features/landing/components/telegram-cta"
import { getLandingPageOptions } from "@/lib/api/generated/@tanstack/react-query.gen"

export const Route = createFileRoute("/_public/")({
  component: HomePage,
})

function HomePage() {
  const landingQuery = useQuery(getLandingPageOptions())

  if (landingQuery.isPending) {
    return (
      <div className="frame-container space-y-6 pt-4 pb-16">
        <Skeleton className="h-80 w-full rounded-[1.75rem]" />
        <Skeleton className="h-[460px] w-full rounded-[1.75rem]" />
      </div>
    )
  }

  const landing = landingQuery.data?.data

  if (!landing) {
    return (
      <>
        <Hero />
        <Manifesto />
      </>
    )
  }

  const orderedKeys =
    landing.sections.length > 0
      ? landing.sections.map((s) => s.key)
      : [
          "featured_course",
          "hero",
          "manifesto",
          "popular_courses",
          "bento",
          "telegram_cta",
        ]

  return (
    <main>
      {orderedKeys.map((key) => {
        switch (key) {
          case "featured_course":
            return landing.featuredCourse ? (
              <FeaturedCourse key={key} course={landing.featuredCourse} />
            ) : null
          case "hero":
            return <Hero key={key} />
          case "manifesto":
            return <Manifesto key={key} />
          case "popular_courses":
            return (
              <PopularCourses key={key} courses={landing.popularCourses} />
            )
          case "bento":
            return <Bento key={key} courses={landing.popularCourses} />
          case "telegram_cta":
            return <TelegramCta key={key} settings={landing.settings} />
          default:
            return null
        }
      })}
    </main>
  )
}
