import { useState } from "react"
import { Link } from "@tanstack/react-router"
import { ChevronRight } from "lucide-react"

import { ContactPurchaseDialog } from "@/components/shared/contact-purchase-dialog"
import { RichTextViewer } from "@/components/shared/rich-text-viewer"
import { UserAvatar } from "@/components/shared/user-avatar"
import type { CourseDetailDto } from "@/types/api"
import { LESSON_FORMS, pluralize, SECTION_FORMS } from "@/utils/format"

import { CourseAside } from "./course-aside"
import { CourseOutcomes } from "./course-outcomes"
import { CourseProgram } from "./course-program"

interface CourseDetailsProps {
  course: CourseDetailDto
}

export function CourseDetails({ course }: CourseDetailsProps) {
  const [purchaseOpen, setPurchaseOpen] = useState(false)

  const flatLessons = [
    ...course.sections.flatMap((s) => s.lessons),
    ...course.standaloneLessons,
  ]

  const nextLesson =
    flatLessons.find((l) => !l.isLocked && !l.isCompleted) ??
    flatLessons.find((l) => !l.isLocked) ??
    null

  const firstFreeLesson =
    flatLessons.find((l) => l.isFreePreview && !l.isLocked) ?? null

  return (
    <main className="page-container pt-6 pb-24 sm:pt-10 sm:pb-32">
      <nav
        aria-label="Навигация"
        className="flex items-center gap-1.5 text-sm text-muted-foreground"
      >
        <Link
          to="/courses"
          className="rounded-sm transition-colors hover:text-foreground"
        >
          Курсы
        </Link>
        <ChevronRight className="size-3.5 shrink-0" />
        <span className="truncate text-foreground">{course.title}</span>
      </nav>

      <div className="mt-6 grid gap-8 lg:mt-8 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:gap-12">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <CourseAside
            course={course}
            nextLesson={nextLesson}
            firstFreeLesson={firstFreeLesson}
          />
        </aside>

        <div className="min-w-0">
          {course.status === "DELETED" || course.status === "ARCHIVED" ? (
            <div className="mb-5 rounded-2xl border border-border bg-secondary/70 px-4 py-3 text-sm text-muted-foreground">
              Курс скрыт из общего каталога, но ваш доступ к урокам и файлам
              сохранён навсегда.
            </div>
          ) : null}

          <h1 className="font-serif text-display-xl font-medium tracking-[-0.02em]">
            {course.title}
          </h1>

          {course.shortDescription && (
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
              {course.shortDescription}
            </p>
          )}

          <div className="mt-6 flex items-center gap-3">
            <UserAvatar
              fullName={course.teacher.fullName}
              avatarUrl={course.teacher.avatarUrl}
              size="md"
              className="shrink-0"
            />
            <div>
              <p className="text-sm font-medium">{course.teacher.fullName}</p>
              {course.teacher.bio && (
                <p className="line-clamp-1 text-xs text-muted-foreground">
                  {course.teacher.bio}
                </p>
              )}
            </div>
          </div>

          <CourseOutcomes outcomes={course.learningOutcomes} />

          {course.fullDescriptionHtml && (
            <section className="mt-12">
              <h2 className="font-display text-display-md font-medium">
                О курсе
              </h2>
              <div className="mt-5">
                <RichTextViewer html={course.fullDescriptionHtml} />
              </div>
            </section>
          )}

          <section className="mt-12">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h2 className="font-display text-display-md font-medium">
                Программа курса
              </h2>
              {flatLessons.length > 0 && (
                <p className="text-sm text-muted-foreground">
                  {pluralize(flatLessons.length, LESSON_FORMS)}
                  {course.sections.length > 0 &&
                    ` · ${pluralize(course.sections.length, SECTION_FORMS)}`}
                </p>
              )}
            </div>

            <div className="mt-6">
              {flatLessons.length > 0 ? (
                <CourseProgram
                  sections={course.sections}
                  standaloneLessons={course.standaloneLessons}
                  nextLessonId={nextLesson?.id ?? null}
                  onLockedClick={() => setPurchaseOpen(true)}
                />
              ) : (
                <div className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
                  Уроки по этому курсу скоро будут добавлены.
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      <ContactPurchaseDialog
        open={purchaseOpen}
        onOpenChange={setPurchaseOpen}
        courseTitle={course.title}
        price={course.price}
        discountPrice={course.discountPrice}
      />
    </main>
  )
}
