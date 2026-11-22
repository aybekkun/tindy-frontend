import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Link, useNavigate } from "@tanstack/react-router"
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  completeLessonMutation,
  getCourseBySlugQueryKey,
  getLessonByIdQueryKey,
  getMyLearningOverviewQueryKey,
  listMyEnrolledCoursesQueryKey,
  uncompleteLessonMutation,
} from "@/lib/api/generated/@tanstack/react-query.gen"
import { normalizeApiError } from "@/lib/api-client"
import type { LessonDetailDto } from "@/types/api"

interface LessonNavigationProps {
  lesson: LessonDetailDto
}

export function LessonNavigation({ lesson }: LessonNavigationProps) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const isQuizLesson = lesson.type === "QUIZ" || Boolean(lesson.quiz)

  const invalidateProgress = () => {
    void queryClient.invalidateQueries({
      queryKey: getLessonByIdQueryKey({ path: { id: lesson.id } }),
    })
    void queryClient.invalidateQueries({
      queryKey: getCourseBySlugQueryKey({ path: { slug: lesson.course.slug } }),
    })
    void queryClient.invalidateQueries({
      queryKey: getMyLearningOverviewQueryKey(),
    })
    void queryClient.invalidateQueries({
      queryKey: listMyEnrolledCoursesQueryKey(),
    })
  }

  const completeMutation = useMutation({
    ...completeLessonMutation(),
    onSuccess: (response) => {
      invalidateProgress()
      if (response.data.canIssueCertificate) {
        toast.success(
          "Поздравляем! Курс пройден на 100% — сертификат доступен!"
        )
      } else {
        toast.success("Урок отмечен как пройденный")
      }
      if (lesson.nextLessonId) {
        void navigate({
          to: "/lesson/$id",
          params: { id: lesson.nextLessonId },
        })
      }
    },
    onError: (err) => {
      toast.error(normalizeApiError(err).message)
    },
  })

  const uncompleteMutation = useMutation({
    ...uncompleteLessonMutation(),
    onSuccess: () => {
      invalidateProgress()
    },
    onError: (err) => {
      toast.error(normalizeApiError(err).message)
    },
  })

  const isPending = completeMutation.isPending || uncompleteMutation.isPending

  return (
    <footer className="sticky right-0 bottom-0 left-0 z-10 border-t border-border bg-background py-3 font-medium">
      <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-4">
        <div>
          {lesson.prevLessonId ? (
            <Button variant="outline" asChild className="gap-2">
              <Link to="/lesson/$id" params={{ id: lesson.prevLessonId }}>
                <ChevronLeft className="size-4" />
                <span className="hidden sm:inline">Предыдущий урок</span>
              </Link>
            </Button>
          ) : (
            <Button variant="outline" disabled className="gap-2">
              <ChevronLeft className="size-4" />
              <span className="hidden sm:inline">Предыдущий урок</span>
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {!isQuizLesson && lesson.isCompleted && (
            <Button
              variant="ghost"
              disabled={isPending}
              onClick={() =>
                uncompleteMutation.mutate({ path: { lessonId: lesson.id } })
              }
            >
              <RotateCcw className="size-4" />
              <span className="hidden sm:inline">Снять отметку</span>
            </Button>
          )}

          {isQuizLesson ? (
            lesson.nextLessonId ? (
              <Button
                variant={lesson.isCompleted ? "default" : "outline"}
                asChild
                className="gap-2"
              >
                <Link to="/lesson/$id" params={{ id: lesson.nextLessonId }}>
                  <span className="hidden sm:inline">Следующий урок</span>
                  <ChevronRight className="size-4" />
                </Link>
              </Button>
            ) : null
          ) : !lesson.isCompleted ? (
            <Button
              variant="default"
              disabled={isPending}
              isLoading={isPending}
              onClick={() =>
                completeMutation.mutate({ path: { lessonId: lesson.id } })
              }
              className="gap-2"
            >
              <span className="hidden sm:inline">
                {lesson.nextLessonId ? "Следующий урок" : "Завершить курс"}
              </span>
              <ChevronRight className="size-4" />
            </Button>
          ) : lesson.nextLessonId ? (
            <Button variant="default" asChild className="gap-2">
              <Link to="/lesson/$id" params={{ id: lesson.nextLessonId }}>
                <span className="hidden sm:inline">Следующий урок</span>
                <ChevronRight className="size-4" />
              </Link>
            </Button>
          ) : (
            <Button variant="outline" disabled className="gap-2">
              <span className="hidden sm:inline">Урок завершён</span>
              <ChevronRight className="size-4" />
            </Button>
          )}
        </div>
      </div>
    </footer>
  )
}
