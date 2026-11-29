import type { ReactNode } from "react"
import { Link } from "@tanstack/react-router"
import { ArrowRight, CheckCircle2, LockOpen } from "lucide-react"

import { CourseCover } from "@/components/shared/course-cover"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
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

export function CourseCard({ course }: CourseCardProps) {
  const payable = getPayablePrice(course.price, course.discountPrice)
  const discount = getDiscountPercent(course.price, course.discountPrice)
  const isCompleted = course.hasAccess && course.progressPercent === 100
  const hasResumeLesson = Boolean(course.hasAccess && course.nextLessonId)

  const lessonsLabel =
    course.lessonsCount > 0
      ? pluralize(course.lessonsCount, LESSON_FORMS)
      : "Уроки скоро"

  const meta = [
    lessonsLabel,
    course.hasFreePreview && !course.hasAccess ? "Бесплатный урок" : null,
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
                  Пройдено 100%
                </>
              ) : (
                <>
                  <LockOpen className="size-3.5 text-brand" />
                  Доступ открыт
                </>
              )}
            </span>
          )}
        </div>,
        "block"
      )}

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {wrapCourseLink(
          <h3
            title={course.title}
            className="truncate font-serif text-[1.625rem] leading-[1.2] font-medium tracking-[-0.01em]"
          >
            {course.title}
          </h3>,
          "hover:underline"
        )}

        {course.shortDescription && (
          <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed text-muted-foreground">
            {course.shortDescription}
          </p>
        )}

        {course.hasAccess && course.lessonsCount > 0 && (
          <div className="mt-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span className="truncate">
                {course.nextLessonTitle
                  ? isCompleted
                    ? "Курс полностью пройден"
                    : `Дальше: ${course.nextLessonTitle}`
                  : meta.join(" · ")}
              </span>
              <span className="shrink-0 font-mono font-medium text-foreground tabular-nums">
                {course.progressPercent}%
              </span>
            </div>
            <Progress value={course.progressPercent} />
          </div>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-5 text-sm">
          {wrapCourseLink(
            <span className="text-muted-foreground transition-colors group-hover:text-foreground">
              {meta.join(" · ")}
            </span>
          )}

          {hasResumeLesson && course.nextLessonId ? (
            <Button size="sm" asChild className="w-full sm:w-auto">
              <Link to="/lesson/$id" params={{ id: course.nextLessonId }}>
                {isCompleted
                  ? "Повторить уроки"
                  : course.progressPercent > 0
                    ? "Продолжить урок"
                    : "Начать обучение"}
                <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          ) : isCompleted ? (
            <span className="font-medium text-success">Сертификат</span>
          ) : course.hasAccess ? (
            <span className="font-medium text-brand tabular-nums">
              Прогресс: {course.progressPercent}%
            </span>
          ) : payable === 0 ? (
            <span className="font-medium text-success">Бесплатно</span>
          ) : (
            <span className="flex items-center gap-2 font-medium text-foreground tabular-nums">
              <span>{formatUzs(payable)}</span>
              {discount !== null && (
                <>
                  <s className="text-xs font-normal text-muted-foreground">
                    {formatUzs(course.price)}
                  </s>
                  <span className="rounded-full bg-success-soft px-2 py-0.5 text-xs font-medium text-success">
                    −{discount}%
                  </span>
                </>
              )}
            </span>
          )}
        </div>
      </div>
    </>
  )

  const cardClass =
    "group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors duration-300 hover:border-foreground/20"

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
