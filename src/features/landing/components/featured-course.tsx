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
        <div className="relative isolate overflow-hidden rounded-[1.75rem] border border-inverse-foreground/10 bg-inverse text-inverse-foreground">
          <Squares
            direction="diagonal"
            speed={0.35}
            squareSize={48}
            borderColor="rgba(148, 163, 184, 0.14)"
            hoverFillColor="rgba(59, 130, 246, 0.16)"
          />

          <BorderBeam size={240} duration={11} borderWidth={1.5} />

          <div className="grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:gap-14 lg:p-14">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-highlight/30 bg-highlight/10 px-3.5 py-1.5 font-mono text-xs uppercase tracking-[0.14em] text-highlight">
                  <span className="size-1.5 rounded-full bg-highlight" />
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

              <h2 className="mt-6 font-serif text-display-lg font-medium tracking-[-0.02em]">
                {course.title}
              </h2>

              {course.shortDescription && (
                <p className="mt-4 max-w-xl text-base leading-relaxed text-inverse-foreground/75 sm:text-lg">
                  {course.shortDescription}
                </p>
              )}

              <p className="mt-5 text-sm text-inverse-foreground/60">
                {pluralize(course.lessonsCount, LESSON_FORMS)} · Преподаватель:{" "}
                {course.teacherName}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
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

                <Button size="lg" variant="highlight" asChild>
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
                imageClassName="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </Link>
          </div>
        </div>
      </BlurFade>
    </section>
  )
}
