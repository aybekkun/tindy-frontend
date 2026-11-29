import { Link } from "@tanstack/react-router"
import { ArrowRight } from "lucide-react"

import { BlurFade } from "@/components/magicui/blur-fade"
import { CourseCard } from "@/components/shared/course-card"
import { Button } from "@/components/ui/button"
import type { LandingCourseSummary } from "@/types/api"

interface PopularCoursesProps {
  courses: LandingCourseSummary[]
}

export function PopularCourses({ courses }: PopularCoursesProps) {
  if (courses.length === 0) return null

  return (
    <section className="page-container py-14 sm:pb-24 lg:pb-28">
      <BlurFade className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-display-lg font-semibold tracking-tight">
            Популярные IT-программы
          </h2>
          <p className="mt-2 text-base text-muted-foreground sm:mt-3 sm:text-lg">
            Стек от практикующих инженеров, который востребован на рынке прямо
            сейчас
          </p>
        </div>
        <Button
          variant="outline"
          className="w-full sm:w-auto sm:shrink-0"
          asChild
        >
          <Link to="/courses">
            Все курсы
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
