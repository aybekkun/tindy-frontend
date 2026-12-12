import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react"
import { Link } from "@tanstack/react-router"
import { CheckCircle2, Lock, Moon, PanelLeft, Phone, Sun } from "lucide-react"

import { AccessibilityMenu } from "@/components/shared/accessibility-menu"
import { ContactPurchaseDialog } from "@/components/shared/contact-purchase-dialog"
import { EditorJsQuizPlayer } from "@/components/shared/editorjs-quiz-player"
import { IssueCertificateModal } from "@/components/shared/issue-certificate-modal"
import { LanguageSwitcher } from "@/components/shared/language-switcher"
import { Logo } from "@/components/shared/logo"
import { RichTextViewer } from "@/components/shared/rich-text-viewer"
import { Seo } from "@/components/shared/seo"
import { UserAccountMenu } from "@/components/shared/user-account-menu"
import { YouTubePlayer } from "@/components/shared/youtube-player"
import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"
import {
  SidebarInset,
  SidebarProvider,
  useSidebar,
} from "@/components/ui/sidebar"
import { Skeleton } from "@/components/ui/skeleton"
import { useLesson, useUpdateLessonStudyState } from "@/features/lessons/api"
import { useTranslation } from "@/hooks/use-translation"
import { ApiError } from "@/lib/api-client"
import { useAuthStore } from "@/stores/auth-store"
import type { LessonDetailDto } from "@/types/api"

import { LessonAttachments } from "./lesson-attachments"
import { LessonNavigation } from "./lesson-navigation"
import { LessonSidebar } from "./lesson-sidebar"

export function LessonContent({ id }: { id: string }) {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const { theme, setTheme } = useTheme()
  const [purchaseOpen, setPurchaseOpen] = useState(false)

  const lessonQuery = useLesson(id)
  const lesson = lessonQuery.data?.data

  const isDark =
    theme === "dark" ||
    (theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches)

  const toggleTheme = () => setTheme(isDark ? "light" : "dark")

  if (lessonQuery.isPending) {
    return (
      <div className="min-h-svh bg-stone-100 dark:bg-background">
        <Seo title={t("lesson.loadingTitle")} noIndex />
        <header className="flex h-16 items-center border-b border-border px-4">
          <Skeleton className="h-5 w-40" />
        </header>
        <div className="mx-auto max-w-4xl space-y-4 p-4">
          <Skeleton className="aspect-video w-full rounded-xl" />
          <Skeleton className="h-8 w-64" />
        </div>
      </div>
    )
  }

  if (lessonQuery.isError || !lesson) {
    const status =
      lessonQuery.error instanceof ApiError ? lessonQuery.error.status : 500

    const heading =
      status === 401
        ? t("lesson.err401Title")
        : status === 403
          ? t("lesson.err403Title")
          : t("lesson.err404Title")

    const description =
      status === 401
        ? t("lesson.err401Desc")
        : status === 403
          ? t("lesson.err403Desc")
          : t("lesson.err404Desc")

    return (
      <div className="flex min-h-svh flex-col bg-stone-100 dark:bg-background">
        <Seo title={t("lesson.accessTitle")} noIndex />
        <header className="flex h-16 items-center justify-between gap-2 border-b border-border bg-card px-4 sm:px-6">
          <Link
            to="/"
            className="flex items-center gap-2 font-display text-lg font-semibold"
          >
            <Logo className="h-7 w-auto" />
            {t("common.brand")}
          </Link>
          <div className="flex items-center gap-1.5">
            <LanguageSwitcher />
            <AccessibilityMenu />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label={t("common.toggleTheme")}
              className="text-muted-foreground hover:text-foreground"
            >
              {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>
          </div>
        </header>
        <main
          id="main-content"
          className="flex flex-1 items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-border bg-card p-5 text-center sm:p-6">
            <span className="mx-auto flex size-10 items-center justify-center rounded-full bg-secondary text-muted-foreground">
              <Lock className="size-4" />
            </span>
            <h1 className="mt-4 font-display text-xl font-medium">
              {heading}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">{description}</p>
            <div className="mt-5 flex flex-col gap-2">
              {status === 401 && !user ? (
                <Button asChild>
                  <Link to="/login" search={{ redirect: `/lesson/${id}` }}>
                    {t("common.loginTelegram")}
                  </Link>
                </Button>
              ) : status === 403 ? (
                <Button onClick={() => setPurchaseOpen(true)}>
                  <Phone />
                  {t("lesson.openCourseAccess")}
                </Button>
              ) : null}
              <Button variant="outline" asChild>
                <Link to="/courses">{t("lesson.toCatalog")}</Link>
              </Button>
            </div>
          </div>
        </main>

        <ContactPurchaseDialog
          open={purchaseOpen}
          onOpenChange={setPurchaseOpen}
          courseTitle={t("purchase.accessTitle")}
        />
      </div>
    )
  }

  return (
    <LessonView
      key={lesson.id}
      lesson={lesson}
      isDark={isDark}
      onToggleTheme={toggleTheme}
    />
  )
}

function LessonView({
  lesson,
  isDark,
  onToggleTheme,
}: {
  lesson: LessonDetailDto
  isDark: boolean
  onToggleTheme: () => void
}) {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const [purchaseOpen, setPurchaseOpen] = useState(false)
  const [certificateModalOpen, setCertificateModalOpen] = useState(false)
  const [isQuizAttemptActive, setIsQuizAttemptActive] = useState(false)
  const [seekRequest, setSeekRequest] = useState<{
    seconds: number
    nonce: number
  } | null>(null)

  const scrollContainerRef = useRef<HTMLDivElement | null>(null)
  const videoContainerRef = useRef<HTMLDivElement | null>(null)
  const lastSavedVideoSecRef = useRef(lesson.watchedSeconds)

  const studyStateMutation = useUpdateLessonStudyState(lesson.id)

  useEffect(() => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: "instant" })
  }, [])

  const handleVideoTimeUpdate = useCallback(
    (seconds: number) => {
      if (!user) return
      if (Math.abs(seconds - lastSavedVideoSecRef.current) < 8) return
      lastSavedVideoSecRef.current = seconds
      studyStateMutation.mutate({
        path: { lessonId: lesson.id },
        body: { watchedSeconds: seconds },
      })
    },
    [lesson.id, studyStateMutation, user]
  )

  const handleTimecodeClick = useCallback((seconds: number) => {
    setSeekRequest({ seconds, nonce: Date.now() })
    videoContainerRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    })
  }, [])

  const lessonPosition = useMemo(() => {
    const ordered = [
      ...lesson.program.sections.flatMap((s) => s.lessons),
      ...lesson.program.standaloneLessons,
    ]
    const idx = ordered.findIndex((l) => l.id === lesson.id)
    const secIdx = lesson.section
      ? lesson.program.sections.findIndex((s) => s.id === lesson.section?.id)
      : -1
    return {
      lessonNumber: idx >= 0 ? idx + 1 : 1,
      totalCount: ordered.length,
      sectionIndex: secIdx >= 0 ? secIdx + 1 : null,
    }
  }, [lesson])

  const hasVideo = Boolean(lesson.youtubeUrl)
  const hasContent = Boolean(lesson.contentHtml)
  const hasAttachments = lesson.attachments.length > 0

  return (
    <SidebarProvider style={{ "--sidebar-width": "20rem" } as CSSProperties}>
      <Seo title={`${lesson.title} — ${lesson.course.title}`} noIndex />
      <LessonSidebar
        course={lesson.course}
        sections={lesson.program.sections}
        standaloneLessons={lesson.program.standaloneLessons}
        activeLessonId={lesson.id}
        onLockedClick={() => setPurchaseOpen(true)}
      />

      <SidebarInset
        id="main-content"
        className="flex h-svh flex-col overflow-hidden bg-stone-100 dark:bg-background"
      >
        <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border bg-card px-3 sm:h-16 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <LessonSidebarTrigger />
            <h1 className="truncate text-sm font-semibold sm:text-base">
              {lesson.course.title}
            </h1>
            <span className="inline-flex shrink-0 rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-medium text-brand tabular-nums sm:px-2.5 sm:py-1 sm:text-xs">
              {lesson.course.progressPercent}%
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <LanguageSwitcher />
            <AccessibilityMenu />

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onToggleTheme}
              aria-label={t("common.toggleTheme")}
              className="text-muted-foreground hover:text-foreground"
            >
              {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>

            {user ? (
              <UserAccountMenu user={user} />
            ) : (
              <Button size="sm" variant="outline" asChild>
                <Link to="/login" search={{ redirect: `/lesson/${lesson.id}` }}>
                  <span className="sm:hidden">{t("common.login")}</span>
                  <span className="hidden sm:inline">
                    {t("common.loginTelegram")}
                  </span>
                </Link>
              </Button>
            )}
          </div>
        </header>

        <div
          ref={scrollContainerRef}
          className="relative flex flex-1 flex-col overflow-y-auto"
        >
          <div className="mx-auto w-full max-w-4xl flex-1 space-y-5 px-3.5 py-4 sm:px-6 sm:py-6">
            {hasVideo ? (
              <div ref={videoContainerRef}>
                <YouTubePlayer
                  key={lesson.id}
                  url={lesson.youtubeUrl}
                  title={lesson.title}
                  initialSeconds={lesson.watchedSeconds}
                  seekRequest={seekRequest}
                  onTimeUpdate={handleVideoTimeUpdate}
                />
              </div>
            ) : null}

            <div className="space-y-2 border-b border-border pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  {lesson.section && lessonPosition.sectionIndex !== null && (
                    <>
                      <span className="font-medium text-foreground/80">
                        {t("lesson.moduleLabel", {
                          index: lessonPosition.sectionIndex,
                          title: lesson.section.title,
                        })}
                      </span>
                      <span>·</span>
                    </>
                  )}
                  <span className="tabular-nums">
                    {t("lesson.counter", {
                      number: lessonPosition.lessonNumber,
                      total: lessonPosition.totalCount || 1,
                    })}
                  </span>
                </div>

                {lesson.isCompleted && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-medium text-success">
                    <CheckCircle2 className="size-3.5" />
                    {t("lesson.completedBadge")}
                  </span>
                )}
              </div>

              <h2 className="font-display text-xl font-semibold tracking-tight break-words sm:text-3xl">
                {lesson.title}
              </h2>
            </div>

            {hasContent && (
              <div className="overflow-x-auto">
                <RichTextViewer
                  html={lesson.contentHtml}
                  onTimecodeClick={hasVideo ? handleTimecodeClick : undefined}
                />
              </div>
            )}

            {hasAttachments && (
              <LessonAttachments
                lessonId={lesson.id}
                attachments={lesson.attachments}
              />
            )}

            {lesson.quiz ? (
              <EditorJsQuizPlayer
                key={lesson.id}
                lessonId={lesson.id}
                courseSlug={lesson.course.slug}
                quiz={lesson.quiz}
                onAttemptActiveChange={setIsQuizAttemptActive}
              />
            ) : null}
          </div>
        </div>

        <LessonNavigation
          lesson={lesson}
          isQuizAttemptActive={isQuizAttemptActive}
          onOpenPurchase={() => setPurchaseOpen(true)}
          onOpenCertificate={() => setCertificateModalOpen(true)}
        />
      </SidebarInset>

      <ContactPurchaseDialog
        open={purchaseOpen}
        onOpenChange={setPurchaseOpen}
        courseId={lesson.course.id}
        courseSlug={lesson.course.slug}
        courseTitle={lesson.course.title}
        price={lesson.course.price}
        discountPrice={lesson.course.discountPrice}
      />

      <IssueCertificateModal
        course={
          certificateModalOpen
            ? {
                id: lesson.course.id,
                title: lesson.course.title,
                slug: lesson.course.slug,
              }
            : null
        }
        lessonId={lesson.id}
        onOpenChange={setCertificateModalOpen}
      />
    </SidebarProvider>
  )
}

function LessonSidebarTrigger() {
  const { t } = useTranslation()
  const { toggleSidebar } = useSidebar()

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={toggleSidebar}
      aria-label={t("lesson.openProgramAria")}
      className="-ml-1.5 h-10 gap-1.5 px-2.5 text-foreground"
    >
      <PanelLeft className="size-4" />
      <span className="text-xs font-medium sm:sr-only">
        {t("lesson.lessonsShort")}
      </span>
    </Button>
  )
}
