import { useMemo } from "react"
import { cn } from "cn"
import DOMPurify from "dompurify"

interface RichTextViewerProps {
  html: string | null | undefined
  className?: string
}

export function RichTextViewer({ html, className }: RichTextViewerProps) {
  const cleanHtml = useMemo(() => {
    if (!html) return ""
    return DOMPurify.sanitize(html, {
      ADD_ATTR: ["target", "rel"],
    })
  }, [html])

  if (!cleanHtml) return null

  return (
    <div
      className={cn("prose-tindy", className)}
      dangerouslySetInnerHTML={{ __html: cleanHtml }}
    />
  )
}
