import type { ReactNode } from "react"
import { cn } from "cn"
import { m } from "framer-motion"

import { useReducedMotion } from "@/hooks/use-reduced-motion"

interface BlurFadeProps {
  children: ReactNode
  className?: string
  duration?: number
  delay?: number
  yOffset?: number
  inView?: boolean
}

const EASE = [0.22, 1, 0.36, 1] as const

/**
 * Lightweight Magic UI BlurFade tuned for mobile 60fps:
 * animates GPU-composited opacity + transform only (no heavy filter blur repaints).
 */
export function BlurFade({
  children,
  className,
  duration = 0.45,
  delay = 0,
  yOffset = 14,
  inView = true,
}: BlurFadeProps) {
  const reduceMotion = useReducedMotion()

  if (reduceMotion) {
    return <div className={className}>{children}</div>
  }

  return (
    <m.div
      initial={{ opacity: 0, y: yOffset }}
      {...(inView
        ? {
            whileInView: { opacity: 1, y: 0 },
            viewport: { once: true, amount: 0.12 },
          }
        : { animate: { opacity: 1, y: 0 } })}
      transition={{ duration, delay, ease: EASE }}
      className={cn(className)}
    >
      {children}
    </m.div>
  )
}
