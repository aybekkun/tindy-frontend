import type { ReactNode } from "react"
import { Link } from "@tanstack/react-router"
import { ArrowRight, CheckCircle2, LockOpen } from "lucide-react"

import { CourseCover } from "@/components/shared/course-cover"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { useTranslation } from "@/hooks/use-translation"
import type { CourseListItemDto, LandingCourseSummary } from "@/types/api"
import {
  formatUzs,
  getDiscountPercent,
  getPayablePrice,
  LESSON_FORMS,
  pluralize,
} from "@/utils/format"

type CourseCardItem = Pick<
  CourseListItemDto | LandingCourseSummary,
  | "id"
  | "title"
  | "slug"
  | "shortDescription"
  | "thumbnailUrl"
  | "price"
  | "discountPrice"
  | "lessonsCount"
  | "hasFreePreview"
  | "hasAccess"
  | "progressPercent"
> & {
  teacherName?: string
  teacher?: { fullName: string }
  nextLessonId?: string | null
  nextLessonTitle?: string | null
}

interface CourseCardProps {
  course: CourseCardItem
}

export function CourseCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card">
      <Skeleton className="aspect-video w-full rounded-none" />
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="mt-2 h-5 w-3/5" />
        <Skeleton className="mt-3 h-4 w-full" />
        <Skeleton className="mt-1.5 h-4 w-5/6" />
        <div className="mt-auto pt-4">
          <div className="space-y-2.5 border-t border-border/70 pt-3.5">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-5 w-32" />
          </div>
        </div>
      </div>
    </div>
  )
}

export function CourseCard({ course }: CourseCardProps) {
  const { t, currentLang } = useTranslation()
  const payable = getPayablePrice(course.price, course.discountPrice)
  const discount = getDiscountPercent(course.price, course.discountPrice)
  const isCompleted = course.hasAccess && course.progressPercent === 100
  const hasResumeLesson = Boolean(course.hasAccess && course.nextLessonId)

  const lessonsLabel =
    course.lessonsCount > 0
      ? pluralize(course.lessonsCount, LESSON_FORMS, currentLang)
      : t("course.card.lessonsSoon")

  const meta = [
    lessonsLabel,
    course.hasFreePreview && !course.hasAccess
      ? t("course.card.freePreview")
      : null,
  ].filter(Boolean)

  const wrapCourseLink = (node: ReactNode, className?: string) =>
    hasResumeLesson ? (
      <Link
        to="/courses/$slug"
        params={{ slug: course.slug }}
        className={className}
      >
        {node}
      </Link>
    ) : (
      <>{node}</>
    )

  const content = (
    <>
      {wrapCourseLink(
        <div className="relative aspect-video overflow-hidden border-b border-border bg-muted">
          <CourseCover
            thumbnailUrl={course.thumbnailUrl}
            title={course.title}
            imageClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />

          {course.hasAccess && (
            <span
              className={
                isCompleted
                  ? "pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-popover/95 px-2.5 py-1 text-xs font-medium text-success shadow-card"
                  : "pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-popover/95 px-2.5 py-1 text-xs font-medium text-foreground shadow-card"
              }
            >
              {isCompleted ? (
                <>
                  <CheckCircle2 className="size-3.5" />
                  {t("course.card.completed")}
                </>
              ) : (
                <>
                  <LockOpen className="size-3.5 text-brand" />
                  {t("course.card.accessOpen")}
                </>
              )}
            </span>
          )}
        </div>,
        "block"
      )}

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {wrapCourseLink(
          <h3
            title={course.title}
            className="line-clamp-2 text-lg leading-snug font-semibold tracking-tight text-foreground"
          >
            {course.title}
          </h3>,
          "hover:underline"
        )}

        {course.shortDescription && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {course.shortDescription}
          </p>
        )}

        {course.hasAccess && course.lessonsCount > 0 && (
          <div className="mt-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span className="truncate">
                {course.nextLessonTitle
                  ? isCompleted
                    ? t("course.card.courseCompleted")
                    : t("course.card.nextLesson", {
                        title: course.nextLessonTitle,
                      })
                  : meta.join(" · ")}
              </span>
              <span className="shrink-0 font-mono font-medium text-foreground tabular-nums">
                {course.progressPercent}%
              </span>
            </div>
            <Progress value={course.progressPercent} />
          </div>
        )}

        <div className="mt-auto pt-4">
          <div className="space-y-2 border-t border-border/70 pt-3.5 text-sm">
            <div className="text-xs text-muted-foreground">
              {wrapCourseLink(
                <span className="transition-colors group-hover:text-foreground">
                  {meta.join(" · ")}
                </span>
              )}
            </div>

            {hasResumeLesson && course.nextLessonId ? (
              <Button size="sm" asChild className="w-full">
                <Link to="/lesson/$id" params={{ id: course.nextLessonId }}>
                  {isCompleted
                    ? t("course.card.repeatLessons")
                    : course.progressPercent > 0
                      ? t("course.card.continueLesson")
                      : t("course.card.startLearning")}
                  <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            ) : isCompleted ? (
              <p className="text-base font-semibold text-success">
                {t("course.card.certificate")}
              </p>
            ) : course.hasAccess ? (
              <p className="text-base font-semibold text-brand tabular-nums">
                {t("course.card.progress", { percent: course.progressPercent })}
              </p>
            ) : payable === 0 ? (
              <p className="text-base font-semibold text-success">
                {t("common.free")}
              </p>
            ) : (
              <div className="flex flex-wrap items-baseline gap-2 text-base font-semibold text-foreground tabular-nums">
                <span>{formatUzs(payable, currentLang)}</span>
                {discount !== null && (
                  <>
                    <s className="text-xs font-normal text-muted-foreground">
                      {formatUzs(course.price, currentLang)}
                    </s>
                    <span className="rounded-full bg-success-soft px-2 py-0.5 text-xs font-medium text-success">
                      −{discount}%
                    </span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )

  const cardClass =
    "group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors duration-300 hover:border-foreground/20"

  if (hasResumeLesson) {
    return <article className={cardClass}>{content}</article>
  }

  return (
    <Link
      to="/courses/$slug"
      params={{ slug: course.slug }}
      className={cardClass}
    >
      {content}
    </Link>
  )
}
