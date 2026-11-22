import { useMemo, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { cn } from "cn"
import DOMPurify from "dompurify"
import {
  CheckCircle2,
  ClipboardCheck,
  History,
  RotateCcw,
  XCircle,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  getCourseBySlugQueryKey,
  getLessonByIdQueryKey,
  getMyLearningOverviewQueryKey,
  listMyEnrolledCoursesQueryKey,
  listMyQuizAttemptsOptions,
  listMyQuizAttemptsQueryKey,
  submitQuizAttemptMutation,
} from "@/lib/api/generated/@tanstack/react-query.gen"
import { normalizeApiError } from "@/lib/api-client"
import type {
  EditorJsBlock,
  EditorJsQuizOption,
  LessonQuizStudentDto,
  QuizAttemptDto,
} from "@/types/api"
import { ATTEMPT_FORMS, formatDate, pluralize } from "@/utils/format"

interface EditorJsQuizPlayerProps {
  lessonId: string
  courseSlug: string
  quiz: LessonQuizStudentDto
}

interface ParsedQuestionData {
  question: string
  questionType: "single" | "multiple"
  options: EditorJsQuizOption[]
  points: number
}

function parseQuestionData(
  data: Record<string, unknown>
): ParsedQuestionData | null {
  const question = typeof data.question === "string" ? data.question : ""
  if (!question) return null
  const questionType =
    data.questionType === "multiple" ? "multiple" : "single"
  const rawOptions = Array.isArray(data.options) ? data.options : []
  const options: EditorJsQuizOption[] = rawOptions
    .filter(
      (opt): opt is { id: string; text: string } =>
        Boolean(opt) &&
        typeof opt === "object" &&
        typeof (opt as { id?: unknown }).id === "string" &&
        typeof (opt as { text?: unknown }).text === "string"
    )
    .map((o) => ({ id: o.id, text: o.text }))
  const points = typeof data.points === "number" ? data.points : 1
  return { question, questionType, options, points }
}

export function EditorJsQuizPlayer({
  lessonId,
  courseSlug,
  quiz,
}: EditorJsQuizPlayerProps) {
  const queryClient = useQueryClient()
  const [answers, setAnswers] = useState<Record<string, string[]>>({})
  const [latestSubmitted, setLatestSubmitted] = useState<QuizAttemptDto | null>(
    null
  )
  const [showAttemptForm, setShowAttemptForm] = useState(!quiz.latestAttempt)
  const [showHistory, setShowHistory] = useState(false)

  const attemptsQuery = useQuery({
    ...listMyQuizAttemptsOptions({ path: { lessonId } }),
    enabled: showHistory,
  })

  const activeResult = latestSubmitted ?? quiz.latestAttempt
  const attemptsUsed = latestSubmitted
    ? latestSubmitted.attemptsUsed
    : quiz.attemptsUsed
  const remainingAttempts = latestSubmitted
    ? latestSubmitted.remainingAttempts
    : quiz.remainingAttempts
  const isPassed = latestSubmitted?.passed || quiz.isPassed

  const canRetake =
    (!isPassed || quiz.allowRetake) &&
    (remainingAttempts === null || remainingAttempts > 0)

  const questionBlocks = useMemo(
    () => quiz.editorJsData.blocks.filter((b) => b.type === "quizQuestion"),
    [quiz.editorJsData.blocks]
  )

  const submitMutation = useMutation({
    ...submitQuizAttemptMutation(),
    onSuccess: (response) => {
      const attempt = response.data
      setLatestSubmitted(attempt)
      setShowAttemptForm(false)

      if (attempt.passed) {
        toast.success(`Тест пройден! Результат: ${attempt.scorePercent}%`)
      } else {
        toast.error(
          `Набрано ${attempt.scorePercent}% (нужно ${quiz.passingScore}%)`
        )
      }

      void queryClient.invalidateQueries({
        queryKey: getLessonByIdQueryKey({ path: { id: lessonId } }),
      })
      void queryClient.invalidateQueries({
        queryKey: getCourseBySlugQueryKey({ path: { slug: courseSlug } }),
      })
      void queryClient.invalidateQueries({
        queryKey: listMyQuizAttemptsQueryKey({ path: { lessonId } }),
      })
      void queryClient.invalidateQueries({
        queryKey: getMyLearningOverviewQueryKey(),
      })
      void queryClient.invalidateQueries({
        queryKey: listMyEnrolledCoursesQueryKey(),
      })
    },
    onError: (err) => {
      toast.error(normalizeApiError(err).message)
    },
  })

  const setSingleAnswer = (blockId: string, optionId: string) => {
    setAnswers((prev) => ({ ...prev, [blockId]: [optionId] }))
  }

  const toggleMultipleAnswer = (
    blockId: string,
    optionId: string,
    checked: boolean
  ) => {
    setAnswers((prev) => {
      const current = prev[blockId] ?? []
      const next = checked
        ? [...new Set([...current, optionId])]
        : current.filter((id) => id !== optionId)
      return { ...prev, [blockId]: next }
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const unanswered = questionBlocks.filter((b, idx) => {
      const id = b.id || `block-${idx + 1}`
      return (answers[id]?.length ?? 0) === 0
    })
    if (unanswered.length > 0) {
      toast.error("Ответьте на все вопросы перед отправкой")
      return
    }

    submitMutation.mutate({
      path: { lessonId },
      body: { answers },
    })
  }

  const handleStartRetake = () => {
    setAnswers({})
    setShowAttemptForm(true)
  }

  return (
    <section className="rounded-3xl border border-border bg-card p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <ClipboardCheck className="size-5" />
          </span>
          <div>
            <h2 className="font-display text-xl font-medium">
              {quiz.title || "Тест по уроку"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Проходной балл: {quiz.passingScore}% · Попытки:{" "}
              {remainingAttempts === null
                ? "неограниченно"
                : `осталось ${remainingAttempts} из ${attemptsUsed + remainingAttempts}`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isPassed && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-3 py-1 text-xs font-medium text-success">
              <CheckCircle2 className="size-3.5" />
              Зачтено
            </span>
          )}
          {attemptsUsed > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowHistory((v) => !v)}
            >
              <History />
              История ({attemptsUsed})
            </Button>
          )}
        </div>
      </div>

      {showHistory && attemptsQuery.data && (
        <div className="mt-5 rounded-2xl border border-border bg-background p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Все попытки
          </p>
          <ul className="mt-3 divide-y divide-border text-sm">
            {attemptsQuery.data.data.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5"
              >
                <span>
                  Попытка #{item.attemptNumber} ·{" "}
                  <span className="text-muted-foreground">
                    {formatDate(item.submittedAt)}
                  </span>
                </span>
                <span
                  className={cn(
                    "font-mono font-medium",
                    item.passed ? "text-success" : "text-destructive"
                  )}
                >
                  {item.scorePercent}% ({item.earnedPoints}/{item.totalPoints})
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {!showAttemptForm && activeResult ? (
        <div className="mt-6 space-y-6">
          <div
            className={cn(
              "flex flex-col justify-between gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center",
              activeResult.passed
                ? "border-success/30 bg-success-soft/50"
                : "border-destructive/30 bg-destructive-soft/50"
            )}
          >
            <div className="flex items-start gap-3">
              {activeResult.passed ? (
                <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-success" />
              ) : (
                <XCircle className="mt-0.5 size-6 shrink-0 text-destructive" />
              )}
              <div>
                <p className="font-display text-lg font-medium">
                  {activeResult.passed
                    ? "Тест успешно сдан"
                    : "Проходной балл не набран"}
                </p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Результат: {activeResult.scorePercent}% (
                  {activeResult.earnedPoints} из {activeResult.totalPoints}{" "}
                  баллов) · Попытка #{activeResult.attemptNumber}
                </p>
              </div>
            </div>

            {canRetake && (
              <Button onClick={handleStartRetake} variant="outline">
                <RotateCcw />
                Пересдать тест
              </Button>
            )}
          </div>

          <div className="space-y-3">
            {activeResult.resultsBreakdown.map((item, idx) => (
              <div
                key={item.blockId}
                className="rounded-2xl border border-border bg-background p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="font-medium">
                    {idx + 1}. {item.question}
                  </p>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium",
                      item.isCorrect
                        ? "bg-success-soft text-success"
                        : "bg-destructive-soft text-destructive"
                    )}
                  >
                    {item.isCorrect ? "Верно" : "Ошибка"} ({item.earnedPoints}/
                    {item.totalPoints})
                  </span>
                </div>
                {item.explanation && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    {item.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>

          {!canRetake && !activeResult.passed && (
            <p className="text-sm text-muted-foreground">
              Все {pluralize(attemptsUsed, ATTEMPT_FORMS)} использованы.
              Обратитесь к преподавателю или администратору за дополнительной
              попыткой.
            </p>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {quiz.editorJsData.blocks.map((block, index) => {
            const blockId = block.id || `block-${index + 1}`

            if (block.type !== "quizQuestion") {
              return <EditorJsStaticBlock key={blockId} block={block} />
            }

            const q = parseQuestionData(block.data)
            if (!q) return null
            const selected = answers[blockId] ?? []

            return (
              <div
                key={blockId}
                className="rounded-2xl border border-border bg-background p-5"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-base font-medium">
                    {q.question}
                  </h3>
                  <span className="shrink-0 font-mono text-xs text-muted-foreground">
                    {q.questionType === "multiple"
                      ? "Несколько ответов"
                      : "Один ответ"}
                  </span>
                </div>

                {q.questionType === "single" ? (
                  <RadioGroup
                    value={selected[0] ?? ""}
                    onValueChange={(val) => setSingleAnswer(blockId, val)}
                    className="mt-4 space-y-2.5"
                  >
                    {q.options.map((opt) => {
                      const active = selected.includes(opt.id)
                      const inputId = `${blockId}-${opt.id}`
                      return (
                        <label
                          key={opt.id}
                          htmlFor={inputId}
                          className={cn(
                            "flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition-colors",
                            active
                              ? "border-primary bg-brand-soft/60"
                              : "border-border hover:bg-secondary/50"
                          )}
                        >
                          <RadioGroupItem value={opt.id} id={inputId} />
                          <span>{opt.text}</span>
                        </label>
                      )
                    })}
                  </RadioGroup>
                ) : (
                  <div className="mt-4 space-y-2.5">
                    {q.options.map((opt) => {
                      const active = selected.includes(opt.id)
                      const inputId = `${blockId}-${opt.id}`
                      return (
                        <label
                          key={opt.id}
                          htmlFor={inputId}
                          className={cn(
                            "flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition-colors",
                            active
                              ? "border-primary bg-brand-soft/60"
                              : "border-border hover:bg-secondary/50"
                          )}
                        >
                          <Checkbox
                            id={inputId}
                            checked={active}
                            onCheckedChange={(checked) =>
                              toggleMultipleAnswer(
                                blockId,
                                opt.id,
                                checked === true
                              )
                            }
                          />
                          <span>{opt.text}</span>
                        </label>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            {activeResult && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowAttemptForm(false)}
              >
                Отмена
              </Button>
            )}
            <Button
              type="submit"
              size="lg"
              isLoading={submitMutation.isPending}
              disabled={remainingAttempts === 0}
            >
              Отправить ответы
            </Button>
          </div>
        </form>
      )}
    </section>
  )
}

function EditorJsStaticBlock({ block }: { block: EditorJsBlock }) {
  const data = block.data

  if (block.type === "header") {
    const text = typeof data.text === "string" ? data.text : ""
    return (
      <h3 className="font-display text-lg font-medium text-foreground">
        {text}
      </h3>
    )
  }

  if (block.type === "paragraph") {
    const raw = typeof data.text === "string" ? data.text : ""
    const clean = DOMPurify.sanitize(raw)
    return (
      <p
        className="text-[15px] leading-relaxed text-foreground/85"
        dangerouslySetInnerHTML={{ __html: clean }}
      />
    )
  }

  if (block.type === "code") {
    const code = typeof data.code === "string" ? data.code : ""
    return (
      <pre className="overflow-x-auto rounded-2xl border border-border bg-background p-4 font-mono text-[13px] leading-6">
        <code>{code}</code>
      </pre>
    )
  }

  if (block.type === "quote") {
    const text = typeof data.text === "string" ? data.text : ""
    return (
      <blockquote className="rounded-2xl border-l-2 border-brand bg-brand-soft/60 px-5 py-3 text-sm">
        {text}
      </blockquote>
    )
  }

  if (block.type === "list") {
    const items = Array.isArray(data.items) ? data.items : []
    const isOrdered = data.style === "ordered"
    const Tag = isOrdered ? "ol" : "ul"
    return (
      <Tag
        className={cn(
          "space-y-1.5 pl-6 text-sm text-foreground/85",
          isOrdered ? "list-decimal" : "list-disc"
        )}
      >
        {items.map((item, idx) => (
          <li key={idx}>
            {typeof item === "string"
              ? item
              : typeof (item as { content?: unknown })?.content === "string"
                ? String((item as { content: string }).content)
                : ""}
          </li>
        ))}
      </Tag>
    )
  }

  if (block.type === "delimiter") {
    return <hr className="border-border" />
  }

  if (block.type === "image") {
    const file = data.file as { url?: string } | undefined
    const url = typeof data.url === "string" ? data.url : file?.url
    if (!url) return null
    return (
      <figure className="overflow-hidden rounded-2xl border border-border">
        <img
          src={url}
          alt={typeof data.caption === "string" ? data.caption : ""}
          className="max-h-96 w-full object-contain"
        />
      </figure>
    )
  }

  return null
}
