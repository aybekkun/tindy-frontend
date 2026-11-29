import { Link } from "@tanstack/react-router"
import { ArrowRight, CheckCircle2, LockOpen } from "lucide-react"

import { BlurFade } from "@/components/magicui/blur-fade"
import { BorderBeam } from "@/components/magicui/border-beam"
import { Squares } from "@/components/reactbits/squares"
import { CourseCover } from "@/components/shared/course-cover"
import { Button } from "@/components/ui/button"
import type { LandingCourseSummary } from "@/types/api"
import {
  formatUzs,
  getDiscountPercent,
  getPayablePrice,
  LESSON_FORMS,
  pluralize,
} from "@/utils/format"

interface FeaturedCourseProps {
  course: LandingCourseSummary
}

export function FeaturedCourse({ course }: FeaturedCourseProps) {
  const payable = getPayablePrice(course.price, course.discountPrice)
  const discount = getDiscountPercent(course.price, course.discountPrice)
  const isCompleted = course.hasAccess && course.progressPercent === 100

  return (
    <section className="frame-container pt-2 pb-3 sm:pb-5">
      <BlurFade>
        <div className="relative isolate overflow-hidden rounded-2xl border border-inverse-foreground/10 bg-inverse text-inverse-foreground sm:rounded-[1.75rem]">
          <Squares
            direction="diagonal"
            speed={0.35}
            squareSize={48}
            borderColor="rgba(148, 163, 184, 0.14)"
            hoverFillColor="rgba(59, 130, 246, 0.16)"
          />

          <BorderBeam size={240} duration={11} borderWidth={1.5} />

          <div className="grid grid-cols-1 items-center gap-6 p-5 sm:gap-8 sm:p-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,460px)] lg:gap-12 lg:p-12">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full border border-highlight/30 bg-highlight/10 px-3 py-1 text-xs font-medium text-highlight">
                  Выбор платформы
                </span>

                {isCompleted ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-3 py-1 text-xs font-medium text-success">
                    <CheckCircle2 className="size-3.5" />
                    Пройдено 100%
                  </span>
                ) : course.hasAccess ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand">
                    <LockOpen className="size-3.5" />
                    Доступ открыт
                  </span>
                ) : null}
              </div>

              <h2 className="mt-4 font-display text-2xl leading-tight font-semibold tracking-tight sm:mt-6 sm:text-display-lg">
                {course.title}
              </h2>

              {course.shortDescription && (
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-inverse-foreground/75 sm:mt-4 sm:text-lg">
                  {course.shortDescription}
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-inverse-foreground/75">
                <span>{pluralize(course.lessonsCount, LESSON_FORMS)}</span>
                <span>Преподаватель: {course.teacherName}</span>
              </div>

              <div className="mt-6 flex flex-col gap-4 border-t border-inverse-foreground/12 pt-5 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:pt-6">
                {!course.hasAccess && (
                  <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-display text-display-md font-medium tabular-nums">
                      {formatUzs(payable)}
                    </span>
                    {discount !== null && (
                      <>
                        <s className="text-sm text-inverse-foreground/45 tabular-nums decoration-inverse-foreground/40">
                          {formatUzs(course.price)}
                        </s>
                        <span className="rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-medium text-success">
                          −{discount}%
                        </span>
                      </>
                    )}
                  </span>
                )}

                <Button
                  size="lg"
                  variant="highlight"
                  className="w-full sm:w-auto"
                  asChild
                >
                  <Link to="/courses/$slug" params={{ slug: course.slug }}>
                    {course.hasAccess ? "Продолжить курс" : "Открыть курс"}
                    <ArrowRight />
                  </Link>
                </Button>
              </div>
            </div>

            <Link
              to="/courses/$slug"
              params={{ slug: course.slug }}
              className="group relative aspect-video overflow-hidden rounded-2xl border border-inverse-foreground/15 bg-inverse/70"
            >
              <CourseCover
                thumbnailUrl={course.thumbnailUrl}
                title={course.title}
                priority
                imageClassName="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </Link>
          </div>
        </div>
      </BlurFade>
    </section>
  )
}
