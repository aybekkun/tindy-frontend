import { useEffect, useState, type CSSProperties } from "react"
import { useQuery } from "@tanstack/react-query"
import { Link } from "@tanstack/react-router"
import { Award, Lock, Phone } from "lucide-react"

import { ContactPurchaseDialog } from "@/components/shared/contact-purchase-dialog"
import { EditorJsQuizPlayer } from "@/components/shared/editorjs-quiz-player"
import { Logo } from "@/components/shared/logo"
import { RichTextViewer } from "@/components/shared/rich-text-viewer"
import { UserAccountMenu } from "@/components/shared/user-account-menu"
import { YouTubePlayer } from "@/components/shared/youtube-player"
import { Button } from "@/components/ui/button"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Skeleton } from "@/components/ui/skeleton"
import { getLessonByIdOptions } from "@/lib/api/generated/@tanstack/react-query.gen"
import { ApiError, normalizeApiError } from "@/lib/api-client"
import { useAuthStore } from "@/stores/auth-store"

import { LessonAttachments } from "./lesson-attachments"
import { LessonNavigation } from "./lesson-navigation"
import { LessonSidebar } from "./lesson-sidebar"

export function LessonContent({ id }: { id: string }) {
  const user = useAuthStore((s) => s.user)
  const [purchaseOpen, setPurchaseOpen] = useState(false)

  const lessonQuery = useQuery({
    ...getLessonByIdOptions({ path: { id } }),
    retry: false,
  })

  const lesson = lessonQuery.data?.data

  useEffect(() => {
    if (lesson) {
      document.title = `${lesson.title} | ${lesson.course.title}`
    }
  }, [lesson])

  if (lessonQuery.isPending) {
    return (
      <div className="min-h-svh bg-background">
        <header className="flex h-16 items-center border-b border-border px-4">
          <Skeleton className="h-5 w-40" />
        </header>
        <div className="mx-auto max-w-4xl space-y-4 p-4">
          <Skeleton className="aspect-video w-full" />
          <Skeleton className="h-8 w-64" />
        </div>
      </div>
    )
  }

  if (lessonQuery.isError || !lesson) {
    const err = normalizeApiError(lessonQuery.error)
    const status = err instanceof ApiError ? err.status : 500

    return (
      <div className="flex min-h-svh flex-col bg-background">
        <header className="flex h-16 items-center border-b border-border px-4">
          <Link
            to="/"
            className="flex items-center gap-2 font-display text-lg font-semibold"
          >
            <Logo className="h-7 w-auto" />
            Tindy
          </Link>
        </header>
        <main className="flex flex-1 items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-center">
            <span className="mx-auto flex size-10 items-center justify-center rounded-full bg-secondary text-muted-foreground">
              <Lock className="size-4" />
            </span>
            <h1 className="mt-4 font-display text-xl font-medium">
              {status === 401
                ? "Войдите в аккаунт"
                : status === 403
                  ? "Урок пока закрыт"
                  : "Урок не найден"}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">{err.message}</p>
            <div className="mt-5 flex flex-col gap-2">
              {status === 401 && !user ? (
                <Button asChild>
                  <Link to="/login" search={{ redirect: `/lesson/${id}` }}>
                    Войти через Telegram
                  </Link>
                </Button>
              ) : status === 403 ? (
                <Button onClick={() => setPurchaseOpen(true)}>
                  <Phone />
                  Связаться для открытия доступа
                </Button>
              ) : null}
              <Button variant="outline" asChild>
                <Link to="/courses">В каталог курсов</Link>
              </Button>
            </div>
          </div>
        </main>

        <ContactPurchaseDialog
          open={purchaseOpen}
          onOpenChange={setPurchaseOpen}
          courseTitle="Доступ к курсу"
          price={0}
          discountPrice={null}
        />
      </div>
    )
  }

  return (
    <SidebarProvider style={{ "--sidebar-width": "20rem" } as CSSProperties}>
      <LessonSidebar
        course={lesson.course}
        sections={lesson.program.sections}
        standaloneLessons={lesson.program.standaloneLessons}
        activeLessonId={lesson.id}
      />

      <SidebarInset className="flex h-svh flex-col overflow-hidden bg-background lg:h-screen">
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-border bg-background px-4">
          <div className="flex min-w-0 items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <h1 className="truncate font-semibold">{lesson.course.title}</h1>
          </div>

          {user ? (
            <UserAccountMenu user={user} />
          ) : (
            <Button size="sm" variant="outline" asChild>
              <Link to="/login" search={{ redirect: `/lesson/${id}` }}>
                Войти
              </Link>
            </Button>
          )}
        </header>

        <main className="relative flex flex-1 flex-col overflow-y-auto">
          <div className="mx-auto w-full max-w-4xl flex-1 space-y-4 p-4">
            {lesson.youtubeUrl ? (
              <YouTubePlayer url={lesson.youtubeUrl} title={lesson.title} />
            ) : null}

            <h2 className="font-display text-xl font-medium">{lesson.title}</h2>

            {lesson.course.progressPercent === 100 &&
              lesson.course.hasAccess && (
                <div className="flex flex-col justify-between gap-3 rounded-xl border border-success/30 bg-success-soft/50 p-4 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-success text-primary-foreground">
                      <Award className="size-4" />
                    </span>
                    <div>
                      <p className="text-sm font-medium">
                        Курс пройден на 100%!
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Именной сертификат с QR-кодом доступен в кабинете.
                      </p>
                    </div>
                  </div>
                  <Button size="sm" asChild className="shrink-0">
                    <Link to="/account/certificates">
                      {lesson.course.certificateCode
                        ? "Открыть сертификат"
                        : "Получить сертификат"}
                    </Link>
                  </Button>
                </div>
              )}

            {lesson.contentHtml ? (
              <RichTextViewer html={lesson.contentHtml} />
            ) : null}

            <LessonAttachments
              lessonId={lesson.id}
              attachments={lesson.attachments}
            />

            {lesson.quiz ? (
              <EditorJsQuizPlayer
                key={lesson.id}
                lessonId={lesson.id}
                courseSlug={lesson.course.slug}
                quiz={lesson.quiz}
              />
            ) : null}
          </div>

          <LessonNavigation lesson={lesson} />
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
