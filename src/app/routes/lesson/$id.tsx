import { createFileRoute } from "@tanstack/react-router"

import { LessonContent } from "@/features/lessons/components/lesson-content"
import { getLessonByIdOptions } from "@/lib/api/generated/@tanstack/react-query.gen"

export const Route = createFileRoute("/lesson/$id")({
  loader: ({ context, params }) =>
    context.queryClient
      .ensureQueryData({
        ...getLessonByIdOptions({ path: { id: params.id } }),
        retry: false,
      })
      .catch(() => undefined),
  component: LessonPage,
})

function LessonPage() {
  const { id } = Route.useParams()
  return <LessonContent id={id} />
}
