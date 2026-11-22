import { useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { createFileRoute, Link } from "@tanstack/react-router"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { CourseDetails } from "@/features/courses/components/course-details"
import { getCourseBySlugOptions } from "@/lib/api/generated/@tanstack/react-query.gen"
import { normalizeApiError } from "@/lib/api-client"

export const Route = createFileRoute("/_public/courses/$slug")({
  component: CourseDetailPage,
})

function CourseDetailPage() {
  const { slug } = Route.useParams()

  const courseQuery = useQuery({
    ...getCourseBySlugOptions({ path: { slug } }),
    retry: false,
  })

  const course = courseQuery.data?.data

  useEffect(() => {
    if (course) {
      document.title = `${course.title} | Tindy`
    }
  }, [course])

  if (courseQuery.isPending) {
    return (
      <div className="page-container py-10">
        <div className="grid gap-8 lg:grid-cols-[380px_minmax(0,1fr)] lg:gap-12">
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
        <h1 className="font-display text-2xl font-medium">Курс не найден</h1>
        <p className="mt-3 text-sm text-muted-foreground">{err.message}</p>
        <Button className="mt-6" asChild>
          <Link to="/courses">Вернуться в каталог</Link>
        </Button>
      </div>
    )
  }

  return <CourseDetails course={course} />
}
