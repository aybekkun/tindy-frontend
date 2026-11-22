import { Link } from "@tanstack/react-router"
import { cn } from "cn"
import {
  Check,
  ClipboardCheck,
  FileText,
  Lock,
  Paperclip,
  Play,
} from "lucide-react"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import type {
  CourseProgramLessonDto,
  CourseSectionDto,
} from "@/types/api"
import { LESSON_FORMS, pluralize } from "@/utils/format"

interface CourseProgramProps {
  sections: CourseSectionDto[]
  standaloneLessons: CourseProgramLessonDto[]
  nextLessonId: string | null
  onLockedClick?: () => void
}

export function CourseProgram({
  sections,
  standaloneLessons,
  nextLessonId,
  onLockedClick,
}: CourseProgramProps) {
  const numbers = new Map<string, number>()
  ;[
    ...sections.flatMap((s) => s.lessons),
    ...standaloneLessons,
  ].forEach((lesson, index) => {
    numbers.set(lesson.id, index + 1)
  })

  if (sections.length === 0) {
    return (
      <ul className="overflow-hidden rounded-2xl border border-border bg-card">
        {standaloneLessons.map((lesson) => (
          <LessonRow
            key={lesson.id}
            lesson={lesson}
            nextLessonId={nextLessonId}
            number={numbers.get(lesson.id) ?? 1}
            onLockedClick={onLockedClick}
          />
        ))}
      </ul>
    )
  }

  const openSection =
    sections.find((sec) => sec.lessons.some((l) => l.id === nextLessonId)) ??
    sections[0]

  return (
    <div className="space-y-3">
      <Accordion
        type="multiple"
        defaultValue={openSection ? [openSection.id] : []}
        className="space-y-3"
      >
        {sections.map((section, index) => {
          const doneCount = section.lessons.filter((l) => l.isCompleted).length
          const isDone =
            section.lessons.length > 0 && doneCount === section.lessons.length

          return (
            <AccordionItem
              key={section.id}
              value={section.id}
              className="overflow-hidden rounded-2xl border border-border bg-card"
            >
              <AccordionTrigger className="min-w-0 items-center px-5 py-4 hover:no-underline [&>svg]:shrink-0">
                <span className="flex min-w-0 flex-1 items-center gap-4">
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-full font-mono text-xs",
                      isDone
                        ? "bg-success-soft text-success"
                        : "bg-secondary text-muted-foreground"
                    )}
                  >
                    {isDone ? (
                      <Check className="size-4" strokeWidth={2.5} />
                    ) : (
                      String(index + 1).padStart(2, "0")
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-foreground">
                      {section.title}
                    </span>
                    <span className="mt-0.5 block text-sm font-normal text-muted-foreground">
                      {pluralize(section.lessons.length, LESSON_FORMS)}
                      {doneCount > 0 && !isDone && ` · пройдено ${doneCount}`}
                    </span>
                  </span>
                </span>
              </AccordionTrigger>
              <AccordionContent className="pb-0">
                <ul className="border-t border-border">
                  {section.lessons.map((lesson) => (
                    <LessonRow
                      key={lesson.id}
                      lesson={lesson}
                      nextLessonId={nextLessonId}
                      number={numbers.get(lesson.id) ?? 1}
                      onLockedClick={onLockedClick}
                    />
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>
          )
        })}
      </Accordion>

      {standaloneLessons.length > 0 && (
        <ul className="overflow-hidden rounded-2xl border border-border bg-card">
          {standaloneLessons.map((lesson) => (
            <LessonRow
              key={lesson.id}
              lesson={lesson}
              nextLessonId={nextLessonId}
              number={numbers.get(lesson.id) ?? 1}
              onLockedClick={onLockedClick}
            />
          ))}
        </ul>
      )}
    </div>
  )
}

function LessonRow({
  lesson,
  nextLessonId,
  number,
  onLockedClick,
}: {
  lesson: CourseProgramLessonDto
  nextLessonId: string | null
  number: number
  onLockedClick?: () => void
}) {
  const isNext = !lesson.isLocked && lesson.id === nextLessonId

  const TypeIcon =
    lesson.type === "QUIZ" || lesson.hasQuiz
      ? ClipboardCheck
      : lesson.type === "TEXT"
        ? FileText
        : Play

  const typeLabel =
    lesson.type === "QUIZ" || lesson.hasQuiz
      ? "Тест"
      : lesson.type === "TEXT"
        ? "Текст"
        : "Видео"

  const inner = (
    <>
      {isNext && (
        <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-primary" />
      )}

      <span
        className={cn(
          "flex size-7 shrink-0 items-center justify-center rounded-full text-xs tabular-nums",
          lesson.isCompleted
            ? "bg-success-soft text-success"
            : isNext
              ? "bg-primary text-primary-foreground"
              : "border border-border text-muted-foreground"
        )}
      >
        {lesson.isCompleted ? (
          <Check className="size-3.5" strokeWidth={3} />
        ) : isNext ? (
          <Play className="size-3 translate-x-px fill-current" />
        ) : (
          number
        )}
      </span>

      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "truncate text-[15px]",
            lesson.isLocked || lesson.isCompleted
              ? "text-muted-foreground"
              : "font-medium text-foreground"
          )}
        >
          {lesson.title}
        </p>
        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <TypeIcon className="size-3" />
            {typeLabel}
          </span>
          {lesson.durationMinutes ? (
            <span>· {lesson.durationMinutes} мин</span>
          ) : null}
          {lesson.attachmentsCount > 0 ? (
            <span className="inline-flex items-center gap-1">
              · <Paperclip className="size-3" /> {lesson.attachmentsCount}
            </span>
          ) : null}
        </div>
      </div>

      {lesson.isFreePreview && lesson.isLocked === false && (
        <span className="shrink-0 rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-medium text-brand">
          Превью
        </span>
      )}

      {lesson.isLocked && (
        <Lock
          aria-label="Доступ закрыт"
          className="size-4 shrink-0 text-muted-foreground"
        />
      )}
    </>
  )

  const rowClass = cn(
    "relative flex items-center gap-4 px-5 py-3.5",
    isNext && "bg-brand-soft/45"
  )

  return (
    <li className="border-b border-border last:border-b-0">
      {lesson.isLocked ? (
        <button
          type="button"
          onClick={onLockedClick}
          className={cn(
            rowClass,
            "w-full text-left transition-colors hover:bg-secondary/50"
          )}
        >
          {inner}
        </button>
      ) : (
        <Link
          to="/lesson/$id"
          params={{ id: lesson.id }}
          className={cn(
            rowClass,
            "transition-colors hover:bg-secondary/60"
          )}
        >
          {inner}
        </Link>
      )}
    </li>
  )
}
