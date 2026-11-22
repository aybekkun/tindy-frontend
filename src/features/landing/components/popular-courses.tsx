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
    <section className="page-container pb-20 sm:pb-28">
      <BlurFade className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-serif text-display-lg font-medium tracking-[-0.02em]">
            Популярные курсы
          </h2>
          <p className="mt-3 text-lg text-muted-foreground">
            Актуальные программы от практикующих преподавателей
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link to="/courses">
            Все курсы
            <ArrowRight />
          </Link>
        </Button>
      </BlurFade>

      <div className="mt-10 grid gap-5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3">
        {courses.slice(0, 6).map((course, idx) => (
          <BlurFade key={course.id} delay={Math.min(idx * 0.04, 0.2)}>
            <CourseCard course={course} />
          </BlurFade>
        ))}
      </div>
    </section>
  )
}
