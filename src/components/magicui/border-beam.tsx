import type { CSSProperties } from "react"
import { cn } from "cn"
import { m } from "framer-motion"

import { useReducedMotion } from "@/hooks/use-reduced-motion"

interface BorderBeamProps {
  className?: string
  size?: number
  duration?: number
  delay?: number
  colorFrom?: string
  colorTo?: string
  borderWidth?: number
  reverse?: boolean
}

/**
 * Magic UI BorderBeam: GPU-composited animated highlight around cards.
 * Hidden on mobile/touch or reduced-motion to preserve battery & 60fps scrolling.
 */
export function BorderBeam({
  className,
  size = 180,
  duration = 9,
  delay = 0,
  colorFrom = "var(--highlight)",
  colorTo = "var(--primary)",
  borderWidth = 1.5,
  reverse = false,
}: BorderBeamProps) {
  const reduceMotion = useReducedMotion()

  if (reduceMotion) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 hidden rounded-[inherit] border-(length:--border-beam-width) border-transparent [mask-composite:intersect] [mask-image:linear-gradient(transparent,transparent),linear-gradient(#000,#000)] [mask-clip:padding-box,border-box] md:block"
      style={
        {
          "--border-beam-width": `${borderWidth}px`,
        } as CSSProperties
      }
    >
      <m.div
        className={cn(
          "aspect-square bg-linear-to-l from-(--color-from) via-(--color-to) to-transparent",
          className
        )}
        style={
          {
            width: size,
            offsetPath: `rect(0 auto auto 0 round ${size}px)`,
            "--color-from": colorFrom,
            "--color-to": colorTo,
          } as CSSProperties
        }
        initial={{ offsetDistance: reverse ? "100%" : "0%" }}
        animate={{ offsetDistance: reverse ? ["100%", "0%"] : ["0%", "100%"] }}
        transition={{
          repeat: Infinity,
          ease: "linear",
          duration,
          delay,
        }}
      />
    </div>
  )
}
