import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query"
import { toast } from "sonner"

import {
  completeLessonMutation,
  getCourseBySlugQueryKey,
  getMyLearningOverviewQueryKey,
  listCoursesQueryKey,
  listMyEnrolledCoursesQueryKey,
  uncompleteLessonMutation,
} from "@/lib/api/generated/@tanstack/react-query.gen"
import { normalizeApiError } from "@/lib/api-client"
import { translate } from "@/lib/i18n"
import type {
  CourseProgressDto,
  CourseProgramLessonDto,
  LessonDetailDto,
} from "@/types/api"

interface UseLessonProgressOptions {
  lessonId?: string
  courseSlug: string
  onCompleted?: (progress: CourseProgressDto) => void
  onUncompleted?: (progress: CourseProgressDto) => void
}

type CachedLessonEnvelope = { data: LessonDetailDto }
type LessonCacheSnapshot = Array<[QueryKey, CachedLessonEnvelope | undefined]>

function isLessonDetailQuery(queryKey: readonly unknown[]): boolean {
  return (queryKey[0] as { _id?: string } | undefined)?._id === "getLessonById"
}

function mapLessons(
  lessons: CourseProgramLessonDto[],
  getCompleted: (lesson: CourseProgramLessonDto) => boolean
): CourseProgramLessonDto[] {
  return lessons.map((l) => ({ ...l, isCompleted: getCompleted(l) }))
}

function applyOptimisticLessonCache(
  queryClient: ReturnType<typeof useQueryClient>,
  targetLessonId: string,
  nextCompleted: boolean
): LessonCacheSnapshot {
  const snapshots = queryClient.getQueriesData<CachedLessonEnvelope>({
    predicate: (q) => isLessonDetailQuery(q.queryKey),
  })

  queryClient.setQueriesData<CachedLessonEnvelope>(
    { predicate: (q) => isLessonDetailQuery(q.queryKey) },
    (old) => {
      if (!old?.data) return old
      const data = old.data
      const allLessons = [
        ...data.program.sections.flatMap((s) => s.lessons),
        ...data.program.standaloneLessons,
      ]
      if (!allLessons.some((l) => l.id === targetLessonId)) return old

      const getCompleted = (l: CourseProgramLessonDto) =>
        l.id === targetLessonId ? nextCompleted : l.isCompleted

      const sections = data.program.sections.map((s) => ({
        ...s,
        lessons: mapLessons(s.lessons, getCompleted),
      }))
      const standaloneLessons = mapLessons(
        data.program.standaloneLessons,
        getCompleted
      )
      const updatedAll = [
        ...sections.flatMap((s) => s.lessons),
        ...standaloneLessons,
      ]
      const totalLessonsCount =
        updatedAll.length || data.course.totalLessonsCount
      const completedLessonsCount = updatedAll.filter(
        (l) => l.isCompleted
      ).length
      const progressPercent =
        totalLessonsCount > 0
          ? Math.round((completedLessonsCount / totalLessonsCount) * 100)
          : 0

      return {
        ...old,
        data: {
          ...data,
          isCompleted:
            data.id === targetLessonId ? nextCompleted : data.isCompleted,
          course: {
            ...data.course,
            completedLessonsCount,
            totalLessonsCount,
            progressPercent,
          },
          program: {
            sections,
            standaloneLessons,
          },
        },
      }
    }
  )

  return snapshots
}

function applyProgressToLessonCache(
  queryClient: ReturnType<typeof useQueryClient>,
  progress: CourseProgressDto
): void {
  const completedSet = new Set(progress.completedLessonIds)

  queryClient.setQueriesData<CachedLessonEnvelope>(
    { predicate: (q) => isLessonDetailQuery(q.queryKey) },
    (old) => {
      if (!old?.data || old.data.courseId !== progress.courseId) return old
      const data = old.data
      const getCompleted = (l: CourseProgramLessonDto) => completedSet.has(l.id)

      return {
        ...old,
        data: {
          ...data,
          isCompleted: completedSet.has(data.id),
          course: {
            ...data.course,
            completedLessonsCount: progress.completedLessonsCount,
            totalLessonsCount: progress.totalLessonsCount,
            progressPercent: progress.progressPercent,
            certificateCode: progress.certificateCode,
          },
          program: {
            sections: data.program.sections.map((s) => ({
              ...s,
              lessons: mapLessons(s.lessons, getCompleted),
            })),
            standaloneLessons: mapLessons(
              data.program.standaloneLessons,
              getCompleted
            ),
          },
        },
      }
    }
  )
}

export function useLessonProgressMutations({
  courseSlug,
  onCompleted,
  onUncompleted,
}: UseLessonProgressOptions) {
  const queryClient = useQueryClient()

  const invalidateProgress = () => {
    void queryClient.invalidateQueries({
      predicate: (q) => isLessonDetailQuery(q.queryKey),
    })
    void queryClient.invalidateQueries({
      queryKey: getCourseBySlugQueryKey({ path: { slug: courseSlug } }),
    })
    void queryClient.invalidateQueries({
      queryKey: getMyLearningOverviewQueryKey(),
    })
    void queryClient.invalidateQueries({
      queryKey: listMyEnrolledCoursesQueryKey(),
    })
    void queryClient.invalidateQueries({
      queryKey: listCoursesQueryKey(),
    })
  }

  const restoreSnapshots = (snapshots?: LessonCacheSnapshot) => {
    for (const [key, data] of snapshots ?? []) {
      queryClient.setQueryData(key, data)
    }
  }

  const complete = useMutation({
    ...completeLessonMutation(),
    onMutate: async (variables) => {
      const targetId = variables.path.lessonId
      await queryClient.cancelQueries({
        predicate: (q) => isLessonDetailQuery(q.queryKey),
      })
      return applyOptimisticLessonCache(queryClient, targetId, true)
    },
    onSuccess: (response) => {
      applyProgressToLessonCache(queryClient, response.data)
      invalidateProgress()
      if (response.data.canIssueCertificate) {
        toast.success(translate("lesson.progress.courseCompletedToast"))
      } else {
        toast.success(translate("lesson.progress.completedToast"))
      }
      onCompleted?.(response.data)
    },
    onError: (err, _variables, context) => {
      restoreSnapshots(context)
      toast.error(normalizeApiError(err).message)
    },
  })

  const uncomplete = useMutation({
    ...uncompleteLessonMutation(),
    onMutate: async (variables) => {
      const targetId = variables.path.lessonId
      await queryClient.cancelQueries({
        predicate: (q) => isLessonDetailQuery(q.queryKey),
      })
      return applyOptimisticLessonCache(queryClient, targetId, false)
    },
    onSuccess: (response) => {
      applyProgressToLessonCache(queryClient, response.data)
      invalidateProgress()
      toast.success(translate("lesson.progress.uncompletedToast"))
      onUncompleted?.(response.data)
    },
    onError: (err, _variables, context) => {
      restoreSnapshots(context)
      toast.error(normalizeApiError(err).message)
    },
  })

  return {
    complete,
    uncomplete,
    isPending: complete.isPending || uncomplete.isPending,
  }
}
