import { useState } from "react"
import { Link } from "@tanstack/react-router"
import { ChevronRight } from "lucide-react"

import { ContactPurchaseDialog } from "@/components/shared/contact-purchase-dialog"
import { RichTextViewer } from "@/components/shared/rich-text-viewer"
import { UserAvatar } from "@/components/shared/user-avatar"
import { useTranslation } from "@/hooks/use-translation"
import type { CourseDetailDto } from "@/types/api"
import { LESSON_FORMS, pluralize, SECTION_FORMS } from "@/utils/format"

import { CourseAside } from "./course-aside"
import { CourseOutcomes } from "./course-outcomes"
import { CourseProgram } from "./course-program"

interface CourseDetailsProps {
  course: CourseDetailDto
}

export function CourseDetails({ course }: CourseDetailsProps) {
  const { t, currentLang } = useTranslation()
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
    <main className="page-container pt-4 pb-16 sm:pt-10 sm:pb-28">
      <nav
        aria-label={t("course.detail.breadcrumbAria")}
        className="flex items-center gap-1.5 text-sm text-muted-foreground"
      >
        <Link
          to="/courses"
          className="rounded-sm transition-colors hover:text-foreground"
        >
          {t("header.courses")}
        </Link>
        <ChevronRight className="size-3.5 shrink-0" />
        <span className="truncate text-foreground">{course.title}</span>
      </nav>

      <div className="mt-5 grid grid-cols-1 gap-6 sm:mt-6 sm:gap-8 lg:mt-8 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:gap-12">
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
              {t("course.detail.hiddenNotice")}
            </div>
          ) : null}

          <h1 className="font-display text-[1.75rem] leading-[1.12] font-semibold tracking-tight break-words sm:text-display-xl">
            {course.title}
          </h1>

          {course.shortDescription && (
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground sm:mt-5 sm:text-xl">
              {course.shortDescription}
            </p>
          )}

          <div className="mt-5 flex w-full items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-card sm:mt-6 sm:inline-flex sm:w-auto">
            <UserAvatar
              fullName={course.teacher.fullName}
              avatarUrl={course.teacher.avatarUrl}
              size="md"
              className="shrink-0"
            />
            <div className="min-w-0">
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
            <section className="mt-9 sm:mt-12">
              <h2 className="font-display text-display-md font-medium">
                {t("course.detail.about")}
              </h2>
              <div className="mt-5">
                <RichTextViewer html={course.fullDescriptionHtml} />
              </div>
            </section>
          )}

          <section className="mt-9 sm:mt-12">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h2 className="font-display text-display-md font-medium">
                {t("course.detail.program")}
              </h2>
              {flatLessons.length > 0 && (
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <span>
                    {pluralize(flatLessons.length, LESSON_FORMS, currentLang)}
                  </span>
                  {course.sections.length > 0 && (
                    <span>
                      {pluralize(
                        course.sections.length,
                        SECTION_FORMS,
                        currentLang
                      )}
                    </span>
                  )}
                </div>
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
                  {t("course.detail.noLessonsYet")}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      <ContactPurchaseDialog
        open={purchaseOpen}
        onOpenChange={setPurchaseOpen}
        courseId={course.id}
        courseSlug={course.slug}
        courseTitle={course.title}
        price={course.price}
        discountPrice={course.discountPrice}
      />
    </main>
  )
}
