import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { cn } from "cn"
import DOMPurify from "dompurify"
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Copy,
  History,
  Play,
  RotateCcw,
  Timer,
  Trophy,
  XCircle,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Skeleton } from "@/components/ui/skeleton"
import { useTranslation } from "@/hooks/use-translation"
import {
  getCourseBySlugQueryKey,
  getMyLearningOverviewQueryKey,
  listCoursesQueryKey,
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
import {
  ATTEMPT_FORMS,
  formatDate,
  formatDurationClock,
  pluralize,
} from "@/utils/format"

interface EditorJsQuizPlayerProps {
  lessonId: string
  courseSlug: string
  quiz: LessonQuizStudentDto
  onAttemptActiveChange?: (isActive: boolean) => void
}

interface ParsedQuestionData {
  question: string
  questionType: "single" | "multiple"
  options: EditorJsQuizOption[]
  points: number
  imageUrl: string | null
}

const SAFE_RASTER_DATA_URL_REGEX =
  /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i

function getSafeQuizImageSrc(raw: unknown): string | null {
  if (typeof raw !== "string") return null
  const trimmed = raw.trim()
  if (!trimmed) return null
  if (trimmed.startsWith("data:")) {
    return SAFE_RASTER_DATA_URL_REGEX.test(trimmed) ? trimmed : null
  }
  if (
    trimmed.startsWith("/uploads/public/") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://")
  ) {
    return trimmed
  }
  return null
}

interface QuizDraftStorage {
  answers: Record<string, string[]>
  startedAt: number | null
}

function getDraftKey(lessonId: string): string {
  return `tindy-quiz-draft:${lessonId}`
}

function readQuizDraft(lessonId: string): QuizDraftStorage {
  if (typeof window === "undefined") return { answers: {}, startedAt: null }
  try {
    const raw = sessionStorage.getItem(getDraftKey(lessonId))
    if (!raw) return { answers: {}, startedAt: null }
    const parsed = JSON.parse(raw) as Partial<QuizDraftStorage>
    return {
      answers:
        parsed.answers && typeof parsed.answers === "object"
          ? parsed.answers
          : {},
      startedAt: typeof parsed.startedAt === "number" ? parsed.startedAt : null,
    }
  } catch {
    return { answers: {}, startedAt: null }
  }
}

function writeQuizDraft(lessonId: string, draft: QuizDraftStorage) {
  if (typeof window === "undefined") return
  try {
    sessionStorage.setItem(getDraftKey(lessonId), JSON.stringify(draft))
  } catch {
    // Ignore storage quota errors
  }
}

function clearQuizDraft(lessonId: string) {
  if (typeof window === "undefined") return
  try {
    sessionStorage.removeItem(getDraftKey(lessonId))
  } catch {
    // Ignore
  }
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
  const imageUrl = getSafeQuizImageSrc(data.imageUrl)
  return { question, questionType, options, points, imageUrl }
}

export function EditorJsQuizPlayer({
  lessonId,
  courseSlug,
  quiz,
  onAttemptActiveChange,
}: EditorJsQuizPlayerProps) {
  const { t, currentLang } = useTranslation()
  const queryClient = useQueryClient()
  const initialDraft = useMemo(() => readQuizDraft(lessonId), [lessonId])
  const hasTimeLimit =
    typeof quiz.timeLimitMinutes === "number" && quiz.timeLimitMinutes > 0

  const [answers, setAnswers] = useState<Record<string, string[]>>(
    () => initialDraft.answers
  )
  const [startedAt, setStartedAt] = useState<number | null>(
    () => initialDraft.startedAt
  )
  const [latestSubmitted, setLatestSubmitted] = useState<QuizAttemptDto | null>(
    null
  )
  const [showAttemptForm, setShowAttemptForm] = useState(
    () => !quiz.latestAttempt
  )
  const [showHistory, setShowHistory] = useState(false)
  const [unansweredIds, setUnansweredIds] = useState<string[]>([])
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null)
  const warnedOneMinuteRef = useRef(false)
  const autoSubmittedRef = useRef(false)
  const answersRef = useRef(answers)
  const questionRefs = useRef<Map<string, HTMLDivElement>>(new Map())

  useEffect(() => {
    answersRef.current = answers
  }, [answers])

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
  const isPassed = Boolean(latestSubmitted?.passed || quiz.isPassed)
  const bestScore =
    latestSubmitted !== null
      ? Math.max(quiz.bestScore ?? 0, latestSubmitted.scorePercent)
      : quiz.bestScore

  const canRetake =
    (!isPassed || quiz.allowRetake) &&
    (remainingAttempts === null || remainingAttempts > 0)

  const questionEntries = useMemo(() => {
    const entries: Array<{ blockId: string; data: ParsedQuestionData }> = []
    quiz.editorJsData.blocks.forEach((block, index) => {
      if (block.type !== "quizQuestion") return
      const parsed = parseQuestionData(block.data)
      if (!parsed) return
      entries.push({
        blockId: block.id || `block-${index + 1}`,
        data: parsed,
      })
    })
    return entries
  }, [quiz.editorJsData.blocks])

  const optionsMapByBlockId = useMemo(() => {
    const map = new Map<string, Map<string, string>>()
    for (const entry of questionEntries) {
      map.set(
        entry.blockId,
        new Map(entry.data.options.map((o) => [o.id, o.text]))
      )
    }
    return map
  }, [questionEntries])

  const questionNumberByBlockId = useMemo(() => {
    return new Map(
      questionEntries.map((entry, idx) => [entry.blockId, idx + 1])
    )
  }, [questionEntries])

  const questionImageByBlockId = useMemo(() => {
    const map = new Map<string, string>()
    for (const entry of questionEntries) {
      if (entry.data.imageUrl) {
        map.set(entry.blockId, entry.data.imageUrl)
      }
    }
    return map
  }, [questionEntries])

  const answeredCount = useMemo(
    () =>
      questionEntries.filter(
        (entry) => (answers[entry.blockId]?.length ?? 0) > 0
      ).length,
    [questionEntries, answers]
  )

  const isTimerGateVisible =
    showAttemptForm && hasTimeLimit && startedAt === null

  useEffect(() => {
    onAttemptActiveChange?.(showAttemptForm && !isPassed)
  }, [showAttemptForm, isPassed, onAttemptActiveChange])

  useEffect(() => {
    if (!showAttemptForm) return
    writeQuizDraft(lessonId, { answers, startedAt })
  }, [answers, startedAt, lessonId, showAttemptForm])

  const submitMutation = useMutation({
    ...submitQuizAttemptMutation(),
    onSuccess: (response) => {
      const attempt = response.data
      setLatestSubmitted(attempt)
      setShowAttemptForm(false)
      setStartedAt(null)
      setRemainingSeconds(null)
      setUnansweredIds([])
      clearQuizDraft(lessonId)

      if (attempt.passed) {
        toast.success(t("quiz.toastPassed", { score: attempt.scorePercent }))
      } else {
        toast.error(
          t("quiz.toastFailed", {
            score: attempt.scorePercent,
            passing: quiz.passingScore,
          })
        )
      }

      void queryClient.invalidateQueries({
        predicate: (q) =>
          (q.queryKey[0] as { _id?: string } | undefined)?._id ===
          "getLessonById",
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
      void queryClient.invalidateQueries({
        queryKey: listCoursesQueryKey(),
      })
    },
    onError: (err) => {
      autoSubmittedRef.current = false
      toast.error(normalizeApiError(err).message)
    },
  })

  const submitCurrentAnswers = useCallback(
    (allowPartial: boolean) => {
      if (submitMutation.isPending) return
      const currentAnswers = answersRef.current

      if (!allowPartial) {
        const missingIds = questionEntries
          .filter((entry) => (currentAnswers[entry.blockId]?.length ?? 0) === 0)
          .map((entry) => entry.blockId)

        if (missingIds.length > 0) {
          setUnansweredIds(missingIds)
          toast.error(t("quiz.toastAnswerAll"))
          const firstMissingEl = questionRefs.current.get(missingIds[0])
          firstMissingEl?.scrollIntoView({ behavior: "smooth", block: "center" })
          return
        }
      }

      setUnansweredIds([])
      submitMutation.mutate({
        path: { lessonId },
        body: { answers: currentAnswers },
      })
    },
    [lessonId, questionEntries, submitMutation, t]
  )

  useEffect(() => {
    if (!showAttemptForm || !hasTimeLimit || startedAt === null) {
      return
    }

    const totalMs = (quiz.timeLimitMinutes ?? 0) * 60_000
    const endAt = startedAt + totalMs

    const updateTimer = () => {
      const leftSec = Math.max(0, Math.ceil((endAt - Date.now()) / 1000))
      setRemainingSeconds(leftSec)

      if (leftSec > 0 && leftSec <= 60 && !warnedOneMinuteRef.current) {
        warnedOneMinuteRef.current = true
        toast.warning(t("quiz.toastOneMinLeft"))
      }

      if (leftSec === 0 && !autoSubmittedRef.current) {
        autoSubmittedRef.current = true
        toast.info(t("quiz.toastTimeUp"))
        submitCurrentAnswers(true)
      }
    }

    const initId = window.setTimeout(updateTimer, 0)
    const timerId = window.setInterval(updateTimer, 1000)
    return () => {
      window.clearTimeout(initId)
      window.clearInterval(timerId)
    }
  }, [
    showAttemptForm,
    hasTimeLimit,
    startedAt,
    quiz.timeLimitMinutes,
    submitCurrentAnswers,
    t,
  ])

  const displayRemainingSeconds =
    showAttemptForm && hasTimeLimit && startedAt !== null
      ? remainingSeconds
      : null

  const setSingleAnswer = (blockId: string, optionId: string) => {
    setAnswers((prev) => ({ ...prev, [blockId]: [optionId] }))
    setUnansweredIds((prev) => prev.filter((id) => id !== blockId))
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
    setUnansweredIds((prev) => prev.filter((id) => id !== blockId))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    submitCurrentAnswers(false)
  }

  const handleStartTimedQuiz = () => {
    warnedOneMinuteRef.current = false
    autoSubmittedRef.current = false
    setStartedAt(Date.now())
  }

  const handleStartRetake = () => {
    setAnswers({})
    setUnansweredIds([])
    warnedOneMinuteRef.current = false
    autoSubmittedRef.current = false
    setStartedAt(null)
    clearQuizDraft(lessonId)
    setShowAttemptForm(true)
  }

  return (
    <section className="rounded-xl border border-border bg-card p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
            <ClipboardCheck className="size-5" />
          </span>
          <div>
            <h2 className="font-display text-xl font-medium">
              {quiz.title || t("quiz.defaultTitle")}
            </h2>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
              <span>
                {t("quiz.passingScore", { score: quiz.passingScore })}
              </span>
              <span>·</span>
              <span>
                {t("quiz.attemptsLabel")}{" "}
                {remainingAttempts === null
                  ? t("quiz.unlimited")
                  : t("quiz.attemptsRemaining", {
                      remaining: remainingAttempts,
                      total: attemptsUsed + remainingAttempts,
                    })}
              </span>
              {hasTimeLimit && (
                <>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-3.5" />
                    {t("quiz.minutes", { count: quiz.timeLimitMinutes ?? 0 })}
                  </span>
                </>
              )}
              {bestScore !== null && (
                <>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 font-medium text-foreground">
                    <Trophy className="size-3.5 text-brand" />
                    {t("quiz.bestScore", { score: bestScore })}
                  </span>
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {displayRemainingSeconds !== null && showAttemptForm && (
            <span
              aria-live="polite"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-semibold tabular-nums",
                displayRemainingSeconds <= 60
                  ? "bg-destructive-soft text-destructive"
                  : "bg-brand-soft text-brand"
              )}
            >
              <Timer className="size-3.5" />
              {formatDurationClock(displayRemainingSeconds)}
            </span>
          )}
          {isPassed && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-3 py-1 text-xs font-medium text-success">
              <CheckCircle2 className="size-3.5" />
              {t("quiz.passedBadge")}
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
              {t("quiz.history", { count: attemptsUsed })}
            </Button>
          )}
        </div>
      </div>

      {showHistory && (
        <div className="mt-5 rounded-lg border border-border bg-background p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {t("quiz.allAttempts")}
          </p>
          {attemptsQuery.isPending ? (
            <div className="mt-3 space-y-2">
              <Skeleton className="h-8 w-full rounded-lg" />
              <Skeleton className="h-8 w-full rounded-lg" />
            </div>
          ) : attemptsQuery.data ? (
            <ul className="mt-3 divide-y divide-border text-sm">
              {attemptsQuery.data.data.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                >
                  <span>
                    {t("quiz.attemptNumber", { num: item.attemptNumber })} ·{" "}
                    <span className="text-muted-foreground">
                      {formatDate(item.submittedAt, currentLang)}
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
          ) : null}
        </div>
      )}

      {!showAttemptForm && activeResult ? (
        <div className="mt-6 space-y-6">
          <div
            className={cn(
              "flex flex-col justify-between gap-4 rounded-lg border p-5 sm:flex-row sm:items-center",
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
                    ? t("quiz.resultPassed")
                    : t("quiz.resultFailed")}
                </p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {t("quiz.resultSummary", {
                    percent: activeResult.scorePercent,
                    earned: activeResult.earnedPoints,
                    total: activeResult.totalPoints,
                    num: activeResult.attemptNumber,
                  })}
                </p>
              </div>
            </div>

            {canRetake && (
              <Button onClick={handleStartRetake} variant="outline">
                <RotateCcw />
                {t("quiz.retake")}
              </Button>
            )}
          </div>

          <div className="space-y-3">
            {activeResult.resultsBreakdown.map((item, idx) => {
              const optionLabels = optionsMapByBlockId.get(item.blockId)
              const selectedLabels = item.selectedOptionIds
                .map((id) => optionLabels?.get(id) ?? id)
                .filter(Boolean)
              const correctLabels = item.correctOptionIds
                .map((id) => optionLabels?.get(id) ?? id)
                .filter(Boolean)

              return (
                <div
                  key={item.blockId}
                  className="rounded-lg border border-border bg-background p-4"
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
                      {item.isCorrect ? t("quiz.correct") : t("quiz.incorrect")}{" "}
                      ({item.earnedPoints}/{item.totalPoints})
                    </span>
                  </div>

                  {questionImageByBlockId.get(item.blockId) && (
                    <figure className="mt-3 overflow-hidden rounded-lg border border-border bg-secondary/20">
                      <img
                        src={questionImageByBlockId.get(item.blockId)}
                        alt={item.question}
                        className="max-h-72 w-full object-contain"
                      />
                    </figure>
                  )}

                  <div className="mt-3 space-y-1.5 text-sm">
                    <p className="text-muted-foreground">
                      <span className="font-medium text-foreground">
                        {t("quiz.yourAnswer")}{" "}
                      </span>
                      {selectedLabels.length > 0
                        ? selectedLabels.join(", ")
                        : t("quiz.noAnswer")}
                    </p>

                    {correctLabels.length > 0 && !item.isCorrect && (
                      <p className="text-success">
                        <span className="font-medium">
                          {t("quiz.correctAnswer")}{" "}
                        </span>
                        {correctLabels.join(", ")}
                      </p>
                    )}

                    {item.explanation && (
                      <p className="rounded-md bg-secondary/60 px-3 py-2 text-muted-foreground">
                        {item.explanation}
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {!canRetake && !activeResult.passed && (
            <p className="text-sm text-muted-foreground">
              {t("quiz.noAttemptsLeft", {
                count: pluralize(attemptsUsed, ATTEMPT_FORMS, currentLang),
              })}
            </p>
          )}
        </div>
      ) : isTimerGateVisible ? (
        <div className="mt-6 rounded-lg border border-border bg-background p-6 text-center">
          <span className="mx-auto flex size-11 items-center justify-center rounded-lg bg-brand-soft text-brand">
            <Timer className="size-5" />
          </span>
          <h3 className="mt-3 font-display text-lg font-medium">
            {t("quiz.timedTitle")}
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-muted-foreground">
            {t("quiz.timedDesc", {
              questions: questionEntries.length,
              minutes: quiz.timeLimitMinutes ?? 0,
            })}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {activeResult && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowAttemptForm(false)}
              >
                {t("quiz.backToResult")}
              </Button>
            )}
            <Button type="button" size="lg" onClick={handleStartTimedQuiz}>
              <Play />
              {t("quiz.startTest")}
            </Button>
          </div>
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
            const qNum = questionNumberByBlockId.get(blockId) ?? 1
            const isMissing = unansweredIds.includes(blockId)

            return (
              <div
                key={blockId}
                ref={(el) => {
                  if (el) questionRefs.current.set(blockId, el)
                  else questionRefs.current.delete(blockId)
                }}
                className={cn(
                  "rounded-lg border bg-background p-4 transition-colors sm:p-5",
                  isMissing ? "border-destructive/70" : "border-border"
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span className="font-mono font-medium">
                    {t("quiz.questionCounter", {
                      num: qNum,
                      total: questionEntries.length,
                      points: q.points,
                    })}
                  </span>
                  <div className="flex items-center gap-2">
                    {isMissing && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-destructive-soft px-2 py-0.5 font-medium text-destructive">
                        <AlertCircle className="size-3" />
                        {t("quiz.missed")}
                      </span>
                    )}
                    <span className="font-mono">
                      {q.questionType === "multiple"
                        ? t("quiz.multipleChoice")
                        : t("quiz.singleChoice")}
                    </span>
                  </div>
                </div>

                <h3 className="mt-2 font-display text-base font-medium">
                  {q.question}
                </h3>

                {q.imageUrl && (
                  <figure className="mt-3 overflow-hidden rounded-lg border border-border bg-secondary/20">
                    <img
                      src={q.imageUrl}
                      alt={q.question}
                      className="max-h-96 w-full object-contain"
                    />
                  </figure>
                )}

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
                            "flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm transition-colors",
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
                            "flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm transition-colors",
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

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <span className="text-sm text-muted-foreground tabular-nums">
              {t("quiz.answeredCounter", {
                answered: answeredCount,
                total: questionEntries.length,
              })}
            </span>
            <div className="flex flex-wrap items-center gap-3">
              {activeResult && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setShowAttemptForm(false)}
                >
                  {t("common.cancel")}
                </Button>
              )}
              <Button
                type="submit"
                size="lg"
                isLoading={submitMutation.isPending}
                disabled={remainingAttempts === 0}
              >
                {t("quiz.submitAnswers")}
              </Button>
            </div>
          </div>
        </form>
      )}
    </section>
  )
}

function EditorJsStaticBlock({ block }: { block: EditorJsBlock }) {
  const { t } = useTranslation()
  const [copied, setCopied] = useState(false)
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
    const handleCopy = () => {
      void navigator.clipboard?.writeText(code).then(() => {
        setCopied(true)
        window.setTimeout(() => setCopied(false), 2000)
      })
    }
    return (
      <div className="relative">
        <button
          type="button"
          onClick={handleCopy}
          className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-lg border border-border bg-card/95 px-2.5 py-1 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-secondary"
        >
          {copied ? (
            <>
              <Check className="size-3" />
              {t("common.copied")}
            </>
          ) : (
            <>
              <Copy className="size-3" />
              {t("common.copy")}
            </>
          )}
        </button>
        <pre className="overflow-x-auto rounded-lg border border-border bg-background p-4 pr-24 font-mono text-[13px] leading-6">
          <code>{code}</code>
        </pre>
      </div>
    )
  }

  if (block.type === "quote") {
    const text = typeof data.text === "string" ? data.text : ""
    return (
      <blockquote className="rounded-lg border-l-2 border-brand bg-brand-soft/60 px-5 py-3 text-sm">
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
    const url = getSafeQuizImageSrc(
      typeof data.url === "string" ? data.url : file?.url
    )
    if (!url) return null
    const caption = typeof data.caption === "string" ? data.caption.trim() : ""
    return (
      <figure className="overflow-hidden rounded-lg border border-border bg-secondary/20">
        <img
          src={url}
          alt={caption}
          className="max-h-96 w-full object-contain"
        />
        {caption && (
          <figcaption className="border-t border-border px-3 py-2 text-xs text-muted-foreground">
            {caption}
          </figcaption>
        )}
      </figure>
    )
  }

  return null
}
