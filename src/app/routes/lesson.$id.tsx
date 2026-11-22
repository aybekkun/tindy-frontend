import { createFileRoute } from "@tanstack/react-router"

import { LessonContent } from "@/features/lessons/components/lesson-content"

export const Route = createFileRoute("/lesson/$id")({
  component: LessonPage,
})

function LessonPage() {
  const { id } = Route.useParams()
  return <LessonContent id={id} />
}
