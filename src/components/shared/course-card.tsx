import { Link } from "@tanstack/react-router"
import { CheckCircle2, LockOpen } from "lucide-react"

import { CourseCover } from "@/components/shared/course-cover"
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
}

interface CourseCardProps {
  course: CourseCardItem
}

export function CourseCard({ course }: CourseCardProps) {
  const payable = getPayablePrice(course.price, course.discountPrice)
  const discount = getDiscountPercent(course.price, course.discountPrice)
  const isCompleted = course.hasAccess && course.progressPercent === 100

  const lessonsLabel =
    course.lessonsCount > 0
      ? pluralize(course.lessonsCount, LESSON_FORMS)
      : "Уроки скоро"

  const meta = [
    lessonsLabel,
    course.hasFreePreview && !course.hasAccess ? "Бесплатный урок" : null,
  ].filter(Boolean)

  return (
    <Link
      to="/courses/$slug"
      params={{ slug: course.slug }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors duration-300 hover:border-foreground/20"
    >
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
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3
          title={course.title}
          className="truncate font-serif text-[1.625rem] leading-[1.2] font-medium tracking-[-0.01em]"
        >
          {course.title}
        </h3>
        {course.shortDescription && (
          <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed text-muted-foreground">
            {course.shortDescription}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pt-5 text-sm">
          <span className="text-muted-foreground">{meta.join(" · ")}</span>

          {isCompleted ? (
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
    </Link>
  )
}
