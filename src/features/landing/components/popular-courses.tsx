import { Link } from "@tanstack/react-router"
import { ArrowRight } from "lucide-react"

import { BlurFade } from "@/components/magicui/blur-fade"
import { CourseCard, CourseCardSkeleton } from "@/components/shared/course-card"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/hooks/use-translation"
import type { LandingCourseSummary } from "@/types/api"

interface PopularCoursesProps {
  courses: LandingCourseSummary[]
}

export function PopularCoursesSkeleton() {
  const { t } = useTranslation()

  return (
    <section
      aria-busy="true"
      aria-label={t("landing.popular.title")}
      className="page-container pt-14 pb-6 sm:pt-20 sm:pb-10 lg:pb-12"
    >
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-display-lg font-semibold tracking-tight">
            {t("landing.popular.title")}
          </h2>
          <p className="mt-2 text-base text-muted-foreground sm:mt-3 sm:text-lg">
            {t("landing.popular.subtitle")}
          </p>
        </div>
        <Button
          variant="outline"
          className="w-full sm:w-auto sm:shrink-0"
          asChild
        >
          <Link to="/courses">
            {t("landing.popular.allCourses")}
            <ArrowRight />
          </Link>
        </Button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:mt-10 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <CourseCardSkeleton key={idx} />
        ))}
      </div>
    </section>
  )
}

export function PopularCourses({ courses }: PopularCoursesProps) {
  const { t } = useTranslation()

  if (courses.length === 0) return null

  return (
    <section className="page-container pt-14 pb-6 sm:pt-20 sm:pb-10 lg:pb-12">
      <BlurFade className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-display-lg font-semibold tracking-tight">
            {t("landing.popular.title")}
          </h2>
          <p className="mt-2 text-base text-muted-foreground sm:mt-3 sm:text-lg">
            {t("landing.popular.subtitle")}
          </p>
        </div>
        <Button
          variant="outline"
          className="w-full sm:w-auto sm:shrink-0"
          asChild
        >
          <Link to="/courses">
            {t("landing.popular.allCourses")}
            <ArrowRight />
          </Link>
        </Button>
      </BlurFade>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:mt-10 sm:grid-cols-2 lg:grid-cols-3">
        {courses.slice(0, 6).map((course, idx) => (
          <BlurFade
            key={course.id}
            delay={Math.min(idx * 0.04, 0.2)}
            className="min-w-0"
          >
            <CourseCard course={course} />
          </BlurFade>
        ))}
      </div>
    </section>
  )
}
