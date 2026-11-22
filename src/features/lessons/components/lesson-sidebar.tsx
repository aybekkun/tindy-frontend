import { useEffect, useRef } from "react"
import { Link } from "@tanstack/react-router"
import { cn } from "cn"
import {
  ArrowLeft,
  CheckCircle,
  ClipboardCheck,
  FileText,
  Lock,
  PlayCircle,
} from "lucide-react"

import { UserAccountMenu } from "@/components/shared/user-account-menu"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar"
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
}

export function LessonSidebar({
  course,
  sections,
  standaloneLessons,
  activeLessonId,
}: LessonSidebarProps) {
  const user = useAuthStore((s) => s.user)
  const { setOpenMobile } = useSidebar()

  const numbers = new Map<string, number>()
  ;[...sections.flatMap((s) => s.lessons), ...standaloneLessons].forEach(
    (lesson, index) => {
      numbers.set(lesson.id, index + 1)
    }
  )

  const closeMobile = () => setOpenMobile(false)

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <Button variant="link" className="text-sidebar-foreground" asChild>
              <Link
                to="/courses/$slug"
                params={{ slug: course.slug }}
                onClick={closeMobile}
              >
                <ArrowLeft className="size-4" />К курсу
              </Link>
            </Button>
          </SidebarMenuItem>
        </SidebarMenu>

        <div className="px-2 pb-2">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Прогресс</span>
              <span className="tabular-nums">{course.progressPercent}%</span>
            </div>
            <Progress value={course.progressPercent} className="h-2" />
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {sections.map((section, index) => (
          <SidebarGroup key={section.id}>
            <SidebarGroupLabel className="flex gap-2 text-sm font-semibold">
              <Badge
                variant="outline"
                className="flex size-6 shrink-0 items-center justify-center rounded-full text-xs"
              >
                {index + 1}
              </Badge>
              <span className="truncate">{section.title}</span>
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuSub>
                    {section.lessons.map((lesson) => (
                      <LessonItemRow
                        key={lesson.id}
                        lesson={lesson}
                        lessonNumber={numbers.get(lesson.id) ?? 1}
                        isCurrent={lesson.id === activeLessonId}
                        onNavigate={closeMobile}
                      />
                    ))}
                  </SidebarMenuSub>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}

        {standaloneLessons.length > 0 && (
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuSub>
                    {standaloneLessons.map((lesson) => (
                      <LessonItemRow
                        key={lesson.id}
                        lesson={lesson}
                        lessonNumber={numbers.get(lesson.id) ?? 1}
                        isCurrent={lesson.id === activeLessonId}
                        onNavigate={closeMobile}
                      />
                    ))}
                  </SidebarMenuSub>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter>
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
                  Войти по Telegram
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
}: {
  lesson: CourseProgramLessonDto
  lessonNumber: number
  isCurrent: boolean
  onNavigate: () => void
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
      return <Lock className="size-4 shrink-0" />
    }
    if (lesson.isCompleted) {
      return <CheckCircle className="size-4 shrink-0 text-success" />
    }
    if (isQuiz) {
      return (
        <ClipboardCheck
          className={cn("size-4 shrink-0", isCurrent && "text-primary")}
        />
      )
    }
    if (lesson.type === "TEXT") {
      return (
        <FileText
          className={cn("size-4 shrink-0", isCurrent && "text-primary")}
        />
      )
    }
    return (
      <PlayCircle
        className={cn("size-4 shrink-0", isCurrent && "text-primary")}
      />
    )
  }

  return (
    <SidebarMenuSubItem>
      <SidebarMenuSubButton
        asChild
        isActive={isCurrent}
        className={cn(
          "group h-auto cursor-pointer py-2 transition-colors",
          lesson.isLocked && "cursor-not-allowed overflow-hidden opacity-60",
          isCurrent && "bg-primary/10! text-primary! hover:bg-primary/10"
        )}
      >
        {lesson.isLocked ? (
          <div className="flex w-full items-start gap-2">
            <div className="mt-0.5">{getStatusIcon()}</div>
            <span className="text-left text-sm text-wrap">
              {lessonNumber}. {lesson.title}
            </span>
          </div>
        ) : (
          <Link
            to="/lesson/$id"
            params={{ id: lesson.id }}
            onClick={onNavigate}
          >
            <div ref={itemRef} className="flex w-full items-start gap-2">
              <div className="mt-0.5">{getStatusIcon()}</div>
              <span className="text-left text-sm text-wrap">
                {lessonNumber}. {lesson.title}
              </span>
            </div>
          </Link>
        )}
      </SidebarMenuSubButton>
    </SidebarMenuSubItem>
  )
}
