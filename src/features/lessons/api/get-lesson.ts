import { useQuery } from "@tanstack/react-query"

import { getLessonByIdOptions } from "@/lib/api/generated/@tanstack/react-query.gen"

export function getLessonQueryOptions(id: string) {
  return getLessonByIdOptions({ path: { id } })
}

export function useLesson(id: string) {
  return useQuery({
    ...getLessonQueryOptions(id),
    retry: false,
  })
}
