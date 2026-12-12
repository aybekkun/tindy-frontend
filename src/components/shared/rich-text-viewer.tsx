import { useEffect, useMemo, useRef } from "react"
import { cn } from "cn"
import DOMPurify from "dompurify"

import { useTranslation } from "@/hooks/use-translation"
import { parseDurationClock } from "@/utils/format"

if (typeof window !== "undefined") {
  DOMPurify.addHook("afterSanitizeAttributes", (node) => {
    if (node.tagName === "A" && node.getAttribute("target") === "_blank") {
      node.setAttribute("rel", "noopener noreferrer nofollow")
    }
  })
}

const TIMECODE_REGEX = /\b(?:\d{1,2}:)?\d{1,2}:\d{2}\b/g

function decorateTimecodesInHtml(sanitizedHtml: string): string {
  if (typeof document === "undefined" || !sanitizedHtml) return sanitizedHtml

  const template = document.createElement("template")
  template.innerHTML = sanitizedHtml

  const walker = document.createTreeWalker(template.content, NodeFilter.SHOW_TEXT)
  const textNodes: Text[] = []
  let current = walker.nextNode()
  while (current) {
    const parentEl = current.parentElement
    if (
      parentEl &&
      !parentEl.closest("code, pre, a, button") &&
      current.nodeValue &&
      TIMECODE_REGEX.test(current.nodeValue)
    ) {
      textNodes.push(current as Text)
    }
    TIMECODE_REGEX.lastIndex = 0
    current = walker.nextNode()
  }

  for (const node of textNodes) {
    const text = node.nodeValue ?? ""
    TIMECODE_REGEX.lastIndex = 0
    const fragment = document.createDocumentFragment()
    let lastIndex = 0
    let match: RegExpExecArray | null

    while ((match = TIMECODE_REGEX.exec(text)) !== null) {
      const label = match[0]
      const seconds = parseDurationClock(label)
      if (match.index > lastIndex) {
        fragment.appendChild(
          document.createTextNode(text.slice(lastIndex, match.index))
        )
      }
      if (seconds !== null) {
        const btn = document.createElement("button")
        btn.type = "button"
        btn.dataset.timecode = String(seconds)
        btn.className =
          "inline-flex items-center rounded-md bg-brand-soft px-1.5 py-0.5 font-mono text-[0.88em] font-medium text-brand transition-colors hover:bg-primary hover:text-primary-foreground"
        btn.textContent = label
        fragment.appendChild(btn)
      } else {
        fragment.appendChild(document.createTextNode(label))
      }
      lastIndex = match.index + label.length
    }

    if (lastIndex < text.length) {
      fragment.appendChild(document.createTextNode(text.slice(lastIndex)))
    }
    node.replaceWith(fragment)
  }

  return template.innerHTML
}

interface RichTextViewerProps {
  html: string | null | undefined
  className?: string
  onTimecodeClick?: (seconds: number) => void
}

export function RichTextViewer({
  html,
  className,
  onTimecodeClick,
}: RichTextViewerProps) {
  const { t } = useTranslation()
  const copyLabel = t("common.copy")
  const copiedLabel = t("common.copied")
  const containerRef = useRef<HTMLDivElement | null>(null)
  const onTimecodeClickRef = useRef(onTimecodeClick)

  useEffect(() => {
    onTimecodeClickRef.current = onTimecodeClick
  }, [onTimecodeClick])

  const hasTimecodeHandler = Boolean(onTimecodeClick)

  const cleanHtml = useMemo(() => {
    if (!html) return ""
    const sanitized = DOMPurify.sanitize(html, {
      ADD_ATTR: ["target", "rel"],
    })
    return hasTimecodeHandler ? decorateTimecodesInHtml(sanitized) : sanitized
  }, [html, hasTimecodeHandler])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const preElements = Array.from(container.querySelectorAll("pre"))
    const cleanups: Array<() => void> = []

    for (const pre of preElements) {
      if (pre.querySelector("[data-copy-code]")) continue
      pre.classList.add("relative", "group")

      const button = document.createElement("button")
      button.type = "button"
      button.dataset.copyCode = "true"
      button.textContent = copyLabel
      button.className =
        "absolute top-2.5 right-2.5 rounded-lg border border-border bg-card/95 px-2.5 py-1 font-sans text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-secondary"

      let resetTimer: number | null = null
      const handleCopy = () => {
        const codeText = pre.querySelector("code")?.textContent ?? pre.textContent ?? ""
        void navigator.clipboard?.writeText(codeText).then(() => {
          button.textContent = copiedLabel
          if (resetTimer) window.clearTimeout(resetTimer)
          resetTimer = window.setTimeout(() => {
            button.textContent = copyLabel
          }, 2000)
        })
      }

      button.addEventListener("click", handleCopy)
      pre.appendChild(button)
      cleanups.push(() => {
        button.removeEventListener("click", handleCopy)
        if (resetTimer) window.clearTimeout(resetTimer)
        button.remove()
      })
    }

    const handleContainerClick = (event: MouseEvent) => {
      const target = event.target
      if (!(target instanceof HTMLElement)) return
      const timecodeBtn = target.closest<HTMLElement>("[data-timecode]")
      if (!timecodeBtn) return
      const sec = Number(timecodeBtn.dataset.timecode)
      if (Number.isFinite(sec)) {
        onTimecodeClickRef.current?.(sec)
      }
    }

    container.addEventListener("click", handleContainerClick)

    return () => {
      container.removeEventListener("click", handleContainerClick)
      for (const cleanup of cleanups) cleanup()
    }
  }, [cleanHtml, copyLabel, copiedLabel])

  if (!cleanHtml) return null

  return (
    <div
      ref={containerRef}
      className={cn("prose-tindy", className)}
      dangerouslySetInnerHTML={{ __html: cleanHtml }}
    />
  )
}
