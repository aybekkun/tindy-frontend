import { useState, type ReactNode } from "react"
import { Link } from "@tanstack/react-router"
import {
  ArrowRight,
  Award,
  BookOpen,
  ExternalLink,
  Layers,
  LockOpen,
  Phone,
  PlayCircle,
  UserCheck,
} from "lucide-react"

import { ContactPurchaseDialog } from "@/components/shared/contact-purchase-dialog"
import { CourseCover } from "@/components/shared/course-cover"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import type { CourseDetailDto, CourseProgramLessonDto } from "@/types/api"
import {
  formatUzs,
  getDiscountPercent,
  getPayablePrice,
  LESSON_FORMS,
  pluralize,
} from "@/utils/format"

interface CourseAsideProps {
  course: CourseDetailDto
  nextLesson: CourseProgramLessonDto | null
  firstFreeLesson: CourseProgramLessonDto | null
}

export function CourseAside({
  course,
  nextLesson,
  firstFreeLesson,
}: CourseAsideProps) {
  const [purchaseOpen, setPurchaseOpen] = useState(false)

  const payable = getPayablePrice(course.price, course.discountPrice)
  const discount = getDiscountPercent(course.price, course.discountPrice)
  const isFinished =
    course.totalLessonsCount > 0 && course.progressPercent === 100
  const isStarted = course.completedLessonsCount > 0

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card sm:rounded-3xl">
        <div className="p-2">
          <div className="relative aspect-video overflow-hidden rounded-2xl bg-inverse">
            <CourseCover
              thumbnailUrl={course.thumbnailUrl}
              title={course.title}
              priority
            />
          </div>
        </div>

        <div className="px-4 pt-3 pb-5 sm:px-5 sm:pt-4 sm:pb-6">
          {course.hasAccess ? (
            <p className="flex items-center gap-2.5 font-display text-xl font-medium tracking-tight sm:text-2xl">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
                <LockOpen className="size-4" />
              </span>
              Курс доступен
            </p>
          ) : (
            <div className="flex flex-wrap items-baseline gap-2.5">
              <p className="font-display text-2xl font-medium tracking-tight tabular-nums sm:text-3xl">
                {formatUzs(payable)}
              </p>
              {discount !== null && (
                <>
                  <s className="text-sm text-muted-foreground tabular-nums">
                    {formatUzs(course.price)}
                  </s>
                  <span className="rounded-full bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand">
                    −{discount}%
                  </span>
                </>
              )}
            </div>
          )}

          {course.hasAccess && course.totalLessonsCount > 0 && (
            <div className="mt-5">
              <div className="flex items-baseline justify-between text-sm">
                <span className="text-muted-foreground">
                  Пройдено {course.completedLessonsCount} из{" "}
                  {course.totalLessonsCount}
                </span>
                <span className="font-mono text-foreground tabular-nums">
                  {course.progressPercent}%
                </span>
              </div>
              <Progress value={course.progressPercent} className="mt-2" />
            </div>
          )}

          <div className="mt-5 flex flex-col gap-2.5">
            {course.hasAccess && nextLesson ? (
              <Button size="lg" className="w-full" asChild>
                <Link to="/lesson/$id" params={{ id: nextLesson.id }}>
                  {isFinished
                    ? "Повторить уроки"
                    : isStarted
                      ? "Продолжить обучение"
                      : "Начать обучение"}
                  <ArrowRight />
                </Link>
              </Button>
            ) : !course.hasAccess ? (
              <>
                <Button
                  size="lg"
                  className="w-full"
                  onClick={() => setPurchaseOpen(true)}
                >
                  <Phone />
                  Получить доступ к курсу
                </Button>
                {firstFreeLesson && (
                  <Button size="lg" variant="outline" className="w-full" asChild>
                    <Link to="/lesson/$id" params={{ id: firstFreeLesson.id }}>
                      <PlayCircle />
                      Открыть бесплатный урок
                    </Link>
                  </Button>
                )}
              </>
            ) : (
              <Button size="lg" className="w-full" disabled>
                Уроки скоро появятся
              </Button>
            )}

            {isFinished && (
              <Button size="lg" variant="outline" className="w-full" asChild>
                <Link to="/account/certificates">
                  <Award className="text-brand" />
                  {course.certificateCode
                    ? "Мой сертификат"
                    : "Получить сертификат"}
                </Link>
              </Button>
            )}

            {course.promoYoutubeUrl && (
              <Button size="lg" variant="ghost" className="w-full" asChild>
                <a
                  href={course.promoYoutubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Обзор на YouTube
                  <ExternalLink />
                </a>
              </Button>
            )}
          </div>
        </div>

        <dl className="divide-y divide-border border-t border-border bg-secondary/35 text-sm">
          <MetaRow icon={<BookOpen />} label="Уроки">
            {course.totalLessonsCount > 0
              ? pluralize(course.totalLessonsCount, LESSON_FORMS)
              : "Скоро"}
          </MetaRow>
          {course.sections.length > 0 && (
            <MetaRow icon={<Layers />} label="Модули">
              {course.sections.length}
            </MetaRow>
          )}
          <MetaRow icon={<UserCheck />} label="Преподаватель">
            {course.teacher.fullName}
          </MetaRow>
          <MetaRow icon={<Award />} label="Сертификат">
            Именной сертификат
          </MetaRow>
        </dl>
      </div>

      <ContactPurchaseDialog
        open={purchaseOpen}
        onOpenChange={setPurchaseOpen}
        courseTitle={course.title}
        price={course.price}
        discountPrice={course.discountPrice}
      />
    </>
  )
}

function MetaRow({
  icon,
  label,
  children,
}: {
  icon: ReactNode
  label: string
  children: ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-5 sm:py-3.5">
      <dt className="flex shrink-0 items-center gap-2.5 text-muted-foreground [&_svg]:size-4">
        {icon}
        {label}
      </dt>
      <dd className="min-w-0 truncate text-right font-medium">{children}</dd>
    </div>
  )
}
