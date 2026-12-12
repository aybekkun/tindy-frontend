import { Link, useNavigate } from "@tanstack/react-router"
import {
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  LockOpen,
  RotateCcw,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { useLessonProgressMutations } from "@/features/lessons/api"
import { useTranslation } from "@/hooks/use-translation"
import type { LessonDetailDto } from "@/types/api"

interface LessonNavigationProps {
  lesson: LessonDetailDto
  isQuizAttemptActive?: boolean
  onOpenPurchase: () => void
  onOpenCertificate: () => void
}

export function LessonNavigation({
  lesson,
  isQuizAttemptActive = false,
  onOpenPurchase,
  onOpenCertificate,
}: LessonNavigationProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const isQuizLesson = lesson.type === "QUIZ" || Boolean(lesson.quiz)

  const { complete, uncomplete, isPending } = useLessonProgressMutations({
    lessonId: lesson.id,
    courseSlug: lesson.course.slug,
  })

  const allProgramLessons = [
    ...lesson.program.sections.flatMap((s) => s.lessons),
    ...lesson.program.standaloneLessons,
  ]
  const hasLockedLessons = allProgramLessons.some((l) => l.isLocked)
  const isPreviewMode = !lesson.course.hasAccess && hasLockedLessons

  const handleCompleteAndContinue = () => {
    complete.mutate(
      { path: { lessonId: lesson.id } },
      {
        onSuccess: () => {
          if (lesson.nextLessonId) {
            void navigate({
              to: "/lesson/$id",
              params: { id: lesson.nextLessonId },
            })
          }
        },
      }
    )
  }

  const handleCompleteOnly = () => {
    complete.mutate({ path: { lessonId: lesson.id } })
  }

  return (
    <footer className="z-10 flex min-h-16 shrink-0 items-center border-t border-border bg-card py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] font-medium md:h-16 md:py-0 md:pb-0">
      <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-2 px-3.5 sm:px-6">
        <div>
          {lesson.prevLessonId ? (
            <Button variant="outline" asChild className="gap-2">
              <Link to="/lesson/$id" params={{ id: lesson.prevLessonId }}>
                <ChevronLeft className="size-4" />
                <span className="sm:hidden">{t("lesson.nav.prevShort")}</span>
                <span className="hidden sm:inline">
                  {t("lesson.nav.prevFull")}
                </span>
              </Link>
            </Button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          {isPreviewMode ? (
            <>
              {lesson.nextLessonId && (
                <Button variant="outline" asChild className="gap-2">
                  <Link to="/lesson/$id" params={{ id: lesson.nextLessonId }}>
                    <span className="sm:hidden">
                      {t("lesson.nav.nextShort")}
                    </span>
                    <span className="hidden sm:inline">
                      {t("lesson.nav.nextFree")}
                    </span>
                    <ChevronRight className="size-4" />
                  </Link>
                </Button>
              )}
              <Button variant="default" onClick={onOpenPurchase} className="gap-2">
                <LockOpen className="size-4" />
                <span>{t("lesson.nav.openFullCourse")}</span>
              </Button>
            </>
          ) : isQuizLesson ? (
            isQuizAttemptActive && !lesson.isCompleted ? (
              <span className="hidden text-xs text-muted-foreground sm:inline">
                {t("lesson.nav.quizHint")}
              </span>
            ) : lesson.nextLessonId ? (
              <Button
                variant={lesson.isCompleted ? "default" : "outline"}
                asChild
                className="gap-2"
              >
                <Link to="/lesson/$id" params={{ id: lesson.nextLessonId }}>
                  <span className="sm:hidden">{t("lesson.nav.nextShort")}</span>
                  <span className="hidden sm:inline">
                    {t("lesson.nav.nextFull")}
                  </span>
                  <ChevronRight className="size-4" />
                </Link>
              </Button>
            ) : (
              <FinalLessonCta
                lesson={lesson}
                onOpenCertificate={onOpenCertificate}
              />
            )
          ) : !lesson.isCompleted ? (
            <>
              {lesson.nextLessonId && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={isPending}
                  onClick={handleCompleteOnly}
                  className="gap-1.5"
                >
                  <Check className="size-4" />
                  <span className="hidden sm:inline">
                    {t("lesson.nav.markCompletedFull")}
                  </span>
                  <span className="sm:hidden">
                    {t("lesson.nav.markCompletedShort")}
                  </span>
                </Button>
              )}
              <Button
                type="button"
                variant="default"
                disabled={isPending}
                isLoading={complete.isPending}
                onClick={handleCompleteAndContinue}
                className="gap-2"
              >
                <span className="sm:hidden">
                  {lesson.nextLessonId
                    ? t("lesson.nav.doneNextShort")
                    : t("lesson.nav.finishShort")}
                </span>
                <span className="hidden sm:inline">
                  {lesson.nextLessonId
                    ? t("lesson.nav.completeAndNext")
                    : t("lesson.nav.finishCourse")}
                </span>
                <ChevronRight className="size-4" />
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="ghost"
                disabled={isPending}
                onClick={() =>
                  uncomplete.mutate({ path: { lessonId: lesson.id } })
                }
              >
                <RotateCcw className="size-4" />
                <span className="sm:hidden">{t("lesson.nav.unmarkShort")}</span>
                <span className="hidden sm:inline">
                  {t("lesson.nav.unmarkFull")}
                </span>
              </Button>
              {lesson.nextLessonId ? (
                <Button variant="default" asChild className="gap-2">
                  <Link to="/lesson/$id" params={{ id: lesson.nextLessonId }}>
                    <span className="sm:hidden">{t("lesson.nav.nextShort")}</span>
                    <span className="hidden sm:inline">
                      {t("lesson.nav.nextFull")}
                    </span>
                    <ChevronRight className="size-4" />
                  </Link>
                </Button>
              ) : (
                <FinalLessonCta
                  lesson={lesson}
                  onOpenCertificate={onOpenCertificate}
                />
              )}
            </>
          )}
        </div>
      </div>
    </footer>
  )
}

function FinalLessonCta({
  lesson,
  onOpenCertificate,
}: {
  lesson: LessonDetailDto
  onOpenCertificate: () => void
}) {
  const { t } = useTranslation()

  if (lesson.course.progressPercent === 100 && lesson.course.hasAccess) {
    if (lesson.course.certificateCode) {
      return (
        <Button variant="default" asChild className="gap-2">
          <Link to="/account/certificates">
            <Award className="size-4" />
            <span>{t("lesson.nav.openCertificate")}</span>
          </Link>
        </Button>
      )
    }

    return (
      <Button
        type="button"
        variant="default"
        onClick={onOpenCertificate}
        className="gap-2"
      >
        <Award className="size-4" />
        <span>{t("lesson.nav.getCertificate")}</span>
      </Button>
    )
  }

  return (
    <Button variant="outline" asChild className="gap-2">
      <Link to="/courses/$slug" params={{ slug: lesson.course.slug }}>
        <span>{t("lesson.toCourse")}</span>
        <ChevronRight className="size-4" />
      </Link>
    </Button>
  )
}
