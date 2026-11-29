import {
  Children,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ElementType,
  type ReactNode,
} from "react"
import { cn } from "cn"
import { m, useInView } from "framer-motion"

import { useReducedMotion } from "@/hooks/use-reduced-motion"

interface SequenceContextValue {
  activeIndex: number
  isInView: boolean
  completeItem: (index: number) => void
}

const SequenceContext = createContext<SequenceContextValue | null>(null)
const ItemIndexContext = createContext<number>(0)

interface TerminalProps {
  children: ReactNode
  className?: string
  sequence?: boolean
  startOnView?: boolean
}

/**
 * Magic UI Terminal window with sequential TypingAnimation and AnimatedSpan lines.
 * Triggers once in view and renders statically when prefers-reduced-motion is enabled.
 */
export function Terminal({
  children,
  className,
  sequence = true,
  startOnView = true,
}: TerminalProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const isInView = useInView(containerRef, { once: true, amount: 0.25 })
  const [activeIndex, setActiveIndex] = useState(0)

  const completeItem = useCallback((index: number) => {
    setActiveIndex((prev) => (prev === index ? index + 1 : prev))
  }, [])

  const contextValue = useMemo<SequenceContextValue>(
    () => ({
      activeIndex,
      isInView: startOnView ? isInView : true,
      completeItem,
    }),
    [activeIndex, completeItem, isInView, startOnView]
  )

  const wrappedChildren = sequence
    ? Children.toArray(children).map((child, idx) => (
        <ItemIndexContext.Provider key={idx} value={idx}>
          {child}
        </ItemIndexContext.Provider>
      ))
    : children

  return (
    <SequenceContext.Provider value={contextValue}>
      <div
        ref={containerRef}
        className={cn(
          "z-0 w-full overflow-hidden rounded-2xl border border-inverse-foreground/15 bg-inverse text-inverse-foreground shadow-sm",
          className
        )}
      >
        <div className="flex items-center gap-2 border-b border-inverse-foreground/10 px-4 py-3">
          <span className="size-2.5 rounded-full bg-red-500/80" />
          <span className="size-2.5 rounded-full bg-amber-400/80" />
          <span className="size-2.5 rounded-full bg-emerald-500/80" />
        </div>
        <pre className="overflow-x-auto p-4 font-mono text-xs leading-6 sm:text-[13px]">
          <code className="grid gap-y-1">{wrappedChildren}</code>
        </pre>
      </div>
    </SequenceContext.Provider>
  )
}

interface TypingAnimationProps {
  children: string
  className?: string
  duration?: number
  delay?: number
  as?: ElementType
}

export function TypingAnimation({
  children,
  className,
  duration = 28,
  delay = 0,
  as: Component = "span",
}: TypingAnimationProps) {
  const seq = useContext(SequenceContext)
  const itemIndex = useContext(ItemIndexContext)
  const reduceMotion = useReducedMotion()

  const shouldStart = Boolean(seq ? seq.isInView && seq.activeIndex >= itemIndex : true)
  const [displayedCount, setDisplayedCount] = useState(0)

  useEffect(() => {
    if (reduceMotion || !shouldStart) return

    let intervalId: number | undefined
    const timeoutId = window.setTimeout(() => {
      let count = 0
      intervalId = window.setInterval(() => {
        count += 1
        setDisplayedCount(count)
        if (count >= children.length) {
          window.clearInterval(intervalId)
          seq?.completeItem(itemIndex)
        }
      }, duration)
    }, delay)

    return () => {
      window.clearTimeout(timeoutId)
      if (intervalId !== undefined) window.clearInterval(intervalId)
    }
  }, [children, delay, duration, itemIndex, reduceMotion, seq, shouldStart])

  const shownText = reduceMotion
    ? children
    : shouldStart
      ? children.slice(0, displayedCount)
      : ""

  return (
    <Component className={cn("font-mono tracking-tight", className)}>
      {shownText || "\u00A0"}
    </Component>
  )
}

interface AnimatedSpanProps {
  children: ReactNode
  className?: string
  delay?: number
}

export function AnimatedSpan({
  children,
  className,
  delay = 140,
}: AnimatedSpanProps) {
  const seq = useContext(SequenceContext)
  const itemIndex = useContext(ItemIndexContext)
  const reduceMotion = useReducedMotion()

  const isReached = Boolean(seq ? seq.isInView && seq.activeIndex >= itemIndex : true)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (reduceMotion || !isReached) return

    const timeoutId = window.setTimeout(() => {
      setVisible(true)
      seq?.completeItem(itemIndex)
    }, delay)

    return () => window.clearTimeout(timeoutId)
  }, [delay, isReached, itemIndex, reduceMotion, seq])

  if (reduceMotion) {
    return <span className={cn("block", className)}>{children}</span>
  }

  return (
    <m.span
      initial={{ opacity: 0, y: -4 }}
      animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: -4 }}
      transition={{ duration: 0.25 }}
      className={cn("block", className)}
    >
      {children}
    </m.span>
  )
}
