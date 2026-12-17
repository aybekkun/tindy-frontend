import {
  BookOpen,
  CheckSquare,
  Contact,
  Copy,
  FileText,
  Layers,
  Link2,
  Printer,
  Send,
  Wifi,
} from "lucide-react"

import type { ToolBadge, ToolBadgeIcon } from "@/features/tools/types/tool"

const BADGE_ICON_MAP: Record<ToolBadgeIcon, typeof Link2> = {
  link: Link2,
  text: FileText,
  wifi: Wifi,
  telegram: Send,
  vcard: Contact,
  book: BookOpen,
  layers: Layers,
  printer: Printer,
  copy: Copy,
  check: CheckSquare,
}

interface ToolBadgeStripProps {
  badges: ToolBadge[]
  label: string
}

export function ToolBadgeStrip({ badges, label }: ToolBadgeStripProps) {
  return (
    <div
      aria-label={label}
      className="flex shrink-0 flex-wrap items-center gap-2"
    >
      {badges.map((item) => {
        const Icon = BADGE_ICON_MAP[item.icon]
        return (
          <span
            key={item.label}
            title={item.label}
            aria-label={item.label}
            className="inline-flex size-10 items-center justify-center rounded-xl border border-border/80 bg-secondary/80 text-foreground transition-colors group-hover:border-brand/30 group-hover:bg-brand-soft/60 group-hover:text-brand"
          >
            <Icon className="size-4.5" aria-hidden="true" />
          </span>
        )
      })}
    </div>
  )
}
