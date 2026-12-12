import type { ReactNode } from "react"
import { ListVideo } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { useTranslation } from "@/hooks/use-translation"

interface LessonProgramDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  courseTitle: string
  children: ReactNode
}

export function LessonProgramDrawer({
  open,
  onOpenChange,
  courseTitle,
  children,
}: LessonProgramDrawerProps) {
  const { t } = useTranslation()

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="lg:hidden"
          aria-label={t("lesson.contentsAria")}
        >
          <ListVideo className="size-4" />
          <span className="hidden sm:inline">{t("lesson.contents")}</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[88%] p-0 sm:max-w-sm">
        <SheetTitle className="sr-only">{t("lesson.contentsAria")}</SheetTitle>
        <SheetDescription className="sr-only">
          {t("lesson.courseLessonsSr", { title: courseTitle })}
        </SheetDescription>
        {children}
      </SheetContent>
    </Sheet>
  )
}
