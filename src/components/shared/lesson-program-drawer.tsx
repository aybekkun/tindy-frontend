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
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="lg:hidden"
          aria-label="Содержание курса"
        >
          <ListVideo className="size-4" />
          <span className="hidden sm:inline">Содержание</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[88%] p-0 sm:max-w-sm">
        <SheetTitle className="sr-only">Содержание курса</SheetTitle>
        <SheetDescription className="sr-only">
          Уроки курса {courseTitle}
        </SheetDescription>
        {children}
      </SheetContent>
    </Sheet>
  )
}
