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
import { Seo } from "@/components/shared/seo"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useTranslation } from "@/hooks/use-translation"
import { getMyLearningOverviewOptions } from "@/lib/api/generated/@tanstack/react-query.gen"

export const Route = createFileRoute("/_authenticated/account/")({
  component: AccountOverviewPage,
})

function AccountOverviewPage() {
  const { t } = useTranslation()
  const overviewQuery = useQuery(getMyLearningOverviewOptions())
  const overview = overviewQuery.data?.data

  return (
    <div className="space-y-8">
      <Seo title={t("account.overview.title")} noIndex />
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-display-lg font-medium">
            {t("account.overview.title")}
          </h1>
          <p className="mt-2 max-w-xl text-muted-foreground">
            {t("account.overview.subtitle")}
          </p>
        </div>
        <Button
          variant="outline"
          className="w-full sm:w-auto sm:shrink-0"
          asChild
        >
          <Link to="/courses">
            {t("header.catalog")}
            <ArrowRight />
          </Link>
        </Button>
      </header>

      {overviewQuery.isPending ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {Array.from({ length: 2 }).map((_, i) => (
              <Skeleton key={i} className="h-72 rounded-2xl" />
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <StatCard
              icon={<BookOpen className="size-4 text-brand" />}
              label={t("account.overview.statCourses")}
              value={overview?.enrolledCoursesCount ?? 0}
            />
            <StatCard
              icon={<CheckCircle2 className="size-4 text-success" />}
              label={t("account.overview.statLessons")}
              value={overview?.completedLessonsCount ?? 0}
            />
            <StatCard
              icon={<GraduationCap className="size-4 text-brand" />}
              label={t("account.overview.statCompleted")}
              value={overview?.completedCoursesCount ?? 0}
            />
            <StatCard
              icon={<Award className="size-4 text-brand" />}
              label={t("account.overview.statCertificates")}
              value={overview?.certificatesCount ?? 0}
            />
          </div>

          <section className="space-y-4">
            <h2 className="font-display text-xl font-medium">
              {t("account.overview.myCourses")}
            </h2>

            {!overview || overview.courses.length === 0 ? (
              <div className="rounded-3xl border border-border bg-card p-8 text-center sm:p-12">
                <p className="font-display text-lg font-medium">
                  {t("account.overview.emptyTitle")}
                </p>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                  {t("account.overview.emptyDesc")}
                </p>
                <Button className="mt-6" asChild>
                  <Link to="/courses">
                    {t("account.overview.goCatalog")}
                    <ArrowRight />
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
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
    <div className="rounded-2xl border border-border bg-card p-4 shadow-card sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">
          {label}
        </span>
        {icon}
      </div>
      <p className="mt-2.5 font-display text-2xl font-medium tabular-nums sm:mt-3 sm:text-3xl">
        {value}
      </p>
    </div>
  )
}
