import { useMutation, useQueryClient } from "@tanstack/react-query"

import {
  getLessonByIdQueryKey,
  getMyLearningOverviewQueryKey,
  listMyEnrolledCoursesQueryKey,
  updateLessonStudyStateMutation,
} from "@/lib/api/generated/@tanstack/react-query.gen"

export function useUpdateLessonStudyState(lessonId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    ...updateLessonStudyStateMutation(),
    onSuccess: (response) => {
      queryClient.setQueryData(
        getLessonByIdQueryKey({ path: { id: lessonId } }),
        (old: unknown) => {
          if (!old || typeof old !== "object" || !("data" in old)) return old
          const prev = old as { data: Record<string, unknown> }
          return {
            ...prev,
            data: {
              ...prev.data,
              watchedSeconds: response.data.watchedSeconds,
            },
          }
        }
      )
      void queryClient.invalidateQueries({
        queryKey: getMyLearningOverviewQueryKey(),
      })
      void queryClient.invalidateQueries({
        queryKey: listMyEnrolledCoursesQueryKey(),
      })
    },
  })
}
