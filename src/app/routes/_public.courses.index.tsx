import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"
import { Search } from "lucide-react"

import { Squares } from "@/components/reactbits/squares"
import { CourseCard } from "@/components/shared/course-card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { listCoursesOptions } from "@/lib/api/generated/@tanstack/react-query.gen"

export const Route = createFileRoute("/_public/courses/")({
  component: CoursesCatalogPage,
})

function CoursesCatalogPage() {
  const [searchTerm, setSearchTerm] = useState("")

  const coursesQuery = useQuery(
    listCoursesOptions({
      query: {
        limit: 50,
        ...(searchTerm.trim() ? { search: searchTerm.trim() } : {}),
      },
    })
  )

  const courses = coursesQuery.data?.data ?? []

  return (
    <main className="pb-24 sm:pb-32">
      <section className="frame-container pt-2">
        <div className="relative isolate overflow-hidden rounded-[1.75rem] border border-inverse-foreground/10 bg-inverse px-6 py-12 text-inverse-foreground sm:px-12 sm:py-16 lg:px-16">
          <Squares
            direction="diagonal"
            speed={0.3}
            squareSize={44}
            borderColor="rgba(148, 163, 184, 0.14)"
          />
          <div className="max-w-2xl">
            <p className="eyebrow text-highlight">Каталог курсов</p>
            <h1 className="mt-4 font-display text-display-xl font-medium">
              Практические курсы по современным технологиям
            </h1>
            <p className="mt-4 text-base leading-relaxed text-inverse-foreground/75 sm:text-lg">
              Видеоуроки, прикреплённые материалы, интерактивные тесты и
              сертификаты с QR-верификацией.
            </p>
          </div>
        </div>
      </section>

      <section className="page-container pt-10 sm:pt-14">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display text-xl font-medium">
            Доступные программы
          </h2>

          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Поиск курса..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-10 rounded-full bg-card pl-10"
            />
          </div>
        </div>

        {coursesQuery.isPending ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-80 w-full rounded-2xl" />
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-border bg-card p-10 text-center">
            <p className="font-display text-lg font-medium">Курсы не найдены</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {searchTerm
                ? "Попробуй изменить поисковый запрос."
                : "Опубликованные курсы скоро появятся в каталоге."}
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
