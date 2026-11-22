import { useQuery } from "@tanstack/react-query"
import { createFileRoute, Link } from "@tanstack/react-router"
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  GraduationCap,
} from "lucide-react"

import { CourseCard } from "@/components/shared/course-card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { getMyLearningOverviewOptions } from "@/lib/api/generated/@tanstack/react-query.gen"

export const Route = createFileRoute("/_authenticated/account/")({
  component: AccountOverviewPage,
})

function AccountOverviewPage() {
  const overviewQuery = useQuery(getMyLearningOverviewOptions())
  const overview = overviewQuery.data?.data

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-display-lg font-medium">
            Моё обучение
          </h1>
          <p className="mt-2 max-w-xl text-muted-foreground">
            Все курсы, к которым тебе открыт доступ, доступны здесь навсегда.
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link to="/courses">
            Каталог курсов
            <ArrowRight />
          </Link>
        </Button>
      </header>

      {overviewQuery.isPending ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {Array.from({ length: 2 }).map((_, i) => (
              <Skeleton key={i} className="h-72 rounded-2xl" />
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              icon={<BookOpen className="size-4 text-brand" />}
              label="Доступных курсов"
              value={overview?.enrolledCoursesCount ?? 0}
            />
            <StatCard
              icon={<CheckCircle2 className="size-4 text-success" />}
              label="Пройдено уроков"
              value={overview?.completedLessonsCount ?? 0}
            />
            <StatCard
              icon={<GraduationCap className="size-4 text-brand" />}
              label="Курсов на 100%"
              value={overview?.completedCoursesCount ?? 0}
            />
            <StatCard
              icon={<Award className="size-4 text-brand" />}
              label="Сертификатов"
              value={overview?.certificatesCount ?? 0}
            />
          </div>

          <section className="space-y-4">
            <h2 className="font-display text-xl font-medium">Мои курсы</h2>

            {!overview || overview.courses.length === 0 ? (
              <div className="rounded-3xl border border-border bg-card p-8 text-center sm:p-12">
                <p className="font-display text-lg font-medium">
                  Пока нет активных курсов
                </p>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                  Выбери курс в каталоге и свяжись с нами по телефону или в
                  Telegram — администратор откроет тебе вечный доступ.
                </p>
                <Button className="mt-6" asChild>
                  <Link to="/courses">
                    Перейти в каталог
                    <ArrowRight />
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2">
                {overview.courses.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: number
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">
          {label}
        </span>
        {icon}
      </div>
      <p className="mt-3 font-display text-3xl font-medium tabular-nums">
        {value}
      </p>
    </div>
  )
}
