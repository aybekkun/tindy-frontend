import { useEffect, useMemo, useRef } from "react"
import { Link } from "@tanstack/react-router"
import { cn } from "cn"
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Lock,
  PlayCircle,
} from "lucide-react"

import { UserAccountMenu } from "@/components/shared/user-account-menu"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { useTranslation } from "@/hooks/use-translation"
import { useAuthStore } from "@/stores/auth-store"
import type {
  CourseProgramLessonDto,
  CourseSectionDto,
  LessonDetailDto,
} from "@/types/api"

interface LessonSidebarProps {
  course: LessonDetailDto["course"]
  sections: CourseSectionDto[]
  standaloneLessons: CourseProgramLessonDto[]
  activeLessonId: string
  onLockedClick?: () => void
}

export function LessonSidebar({
  course,
  sections,
  standaloneLessons,
  activeLessonId,
  onLockedClick,
}: LessonSidebarProps) {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const { setOpenMobile } = useSidebar()

  const numbers = useMemo(() => {
    const map = new Map<string, number>()
    ;[...sections.flatMap((s) => s.lessons), ...standaloneLessons].forEach(
      (lesson, index) => {
        map.set(lesson.id, index + 1)
      }
    )
    return map
  }, [sections, standaloneLessons])

  const closeMobile = () => setOpenMobile(false)

  const handleLockedLessonClick = () => {
    closeMobile()
    onLockedClick?.()
  }

  return (
    <Sidebar>
      <SidebarHeader className="space-y-2.5 border-b border-sidebar-border p-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <Button variant="link" className="text-sidebar-foreground" asChild>
              <Link
                to="/courses/$slug"
                params={{ slug: course.slug }}
                onClick={closeMobile}
              >
                <ArrowLeft className="size-4" />
                {t("lesson.toCourse")}
              </Link>
            </Button>
          </SidebarMenuItem>
        </SidebarMenu>

        <div className="rounded-lg bg-secondary/60 p-2.5">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                {t("course.aside.completedCount", {
                  done: course.completedLessonsCount,
                  total: course.totalLessonsCount,
                })}
              </span>
              <span className="font-medium text-foreground tabular-nums">
                {course.progressPercent}%
              </span>
            </div>
            <Progress value={course.progressPercent} className="h-2" />
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="gap-5 px-4 py-4">
        {sections.map((section, index) => (
          <SidebarGroup key={section.id} className="p-0">
            <div className="mb-2.5 flex items-center gap-2.5">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-sidebar-border bg-secondary/70 text-xs font-medium text-foreground tabular-nums">
                {index + 1}
              </span>
              <span className="line-clamp-2 text-sm font-medium text-muted-foreground">
                {section.title}
              </span>
            </div>

            <SidebarGroupContent className="ml-3 w-auto border-l border-sidebar-border py-0.5 pl-3">
              <SidebarMenu className="gap-1.5">
                {section.lessons.map((lesson) => (
                  <LessonItemRow
                    key={lesson.id}
                    lesson={lesson}
                    lessonNumber={numbers.get(lesson.id) ?? 1}
                    isCurrent={lesson.id === activeLessonId}
                    onNavigate={closeMobile}
                    onLockedClick={handleLockedLessonClick}
                  />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}

        {standaloneLessons.length > 0 && (
          <SidebarGroup className="p-0">
            <SidebarGroupContent>
              <SidebarMenu className="gap-1.5">
                {standaloneLessons.map((lesson) => (
                  <LessonItemRow
                    key={lesson.id}
                    lesson={lesson}
                    lessonNumber={numbers.get(lesson.id) ?? 1}
                    isCurrent={lesson.id === activeLessonId}
                    onNavigate={closeMobile}
                    onLockedClick={handleLockedLessonClick}
                  />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="h-16 shrink-0 justify-center border-t border-sidebar-border px-2 py-0">
        <SidebarMenu>
          <SidebarMenuItem>
            {user ? (
              <UserAccountMenu user={user} variant="sidebar" />
            ) : (
              <Button size="sm" variant="outline" className="w-full" asChild>
                <Link
                  to="/login"
                  search={{ redirect: `/lesson/${activeLessonId}` }}
                >
                  {t("common.loginTelegram")}
                </Link>
              </Button>
            )}
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}

function LessonItemRow({
  lesson,
  lessonNumber,
  isCurrent,
  onNavigate,
  onLockedClick,
}: {
  lesson: CourseProgramLessonDto
  lessonNumber: number
  isCurrent: boolean
  onNavigate: () => void
  onLockedClick: () => void
}) {
  const itemRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isCurrent && itemRef.current) {
      itemRef.current.scrollIntoView({
        behavior: "instant",
        block: "center",
      })
    }
  }, [isCurrent])

  const isQuiz = lesson.type === "QUIZ" || lesson.hasQuiz

  const getStatusIcon = () => {
    if (lesson.isLocked) {
      return <Lock className="size-4 shrink-0 text-muted-foreground" />
    }
    if (lesson.isCompleted) {
      return <CheckCircle2 className="size-4 shrink-0 text-success" />
    }
    if (isQuiz) {
      return (
        <ClipboardCheck
          className={cn("size-4 shrink-0", isCurrent && "text-brand")}
        />
      )
    }
    if (lesson.type === "TEXT") {
      return (
        <FileText
          className={cn("size-4 shrink-0", isCurrent && "text-brand")}
        />
      )
    }
    return (
      <PlayCircle
        className={cn("size-4 shrink-0", isCurrent && "text-brand")}
      />
    )
  }

  const rowContent = (
    <div ref={itemRef} className="flex w-full items-start gap-2.5">
      <div className="mt-0.5 shrink-0">{getStatusIcon()}</div>
      <span className="min-w-0 flex-1 text-left text-sm leading-snug text-wrap">
        {lessonNumber}. {lesson.title}
      </span>
    </div>
  )

  return (
    <SidebarMenuItem>
      {lesson.isLocked ? (
        <SidebarMenuButton
          type="button"
          onClick={onLockedClick}
          className="h-auto rounded-md px-3 py-2 opacity-75 hover:opacity-100"
        >
          {rowContent}
        </SidebarMenuButton>
      ) : (
        <SidebarMenuButton
          asChild
          isActive={isCurrent}
          className={cn(
            "h-auto rounded-md px-3 py-2 transition-colors",
            isCurrent &&
              "bg-brand-soft! font-medium text-brand! hover:bg-brand-soft"
          )}
        >
          <Link
            to="/lesson/$id"
            params={{ id: lesson.id }}
            aria-current={isCurrent ? "page" : undefined}
            onClick={onNavigate}
          >
            {rowContent}
          </Link>
        </SidebarMenuButton>
      )}
    </SidebarMenuItem>
  )
}
