import { useMemo, type CSSProperties } from "react"
import { cn } from "cn"

import { useReducedMotion } from "@/hooks/use-reduced-motion"

interface MeteorsProps {
  number?: number
  minDelay?: number
  maxDelay?: number
  minDuration?: number
  maxDuration?: number
  angle?: number
  className?: string
}

type MeteorStyle = CSSProperties & {
  "--angle": string
}

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

export function Meteors({
  number = 20,
  minDelay = 0.2,
  maxDelay = 1.2,
  minDuration = 2,
  maxDuration = 10,
  angle = 215,
  className,
}: MeteorsProps) {
  const reduceMotion = useReducedMotion()

  const meteorStyles = useMemo<MeteorStyle[]>(() => {
    return Array.from({ length: number }, (_, idx) => {
      const rLeft = pseudoRandom(idx + 1)
      const rDelay = pseudoRandom(idx + 101)
      const rDuration = pseudoRandom(idx + 201)
      const delay = rDelay * (maxDelay - minDelay) + minDelay
      const duration = Math.floor(
        rDuration * (maxDuration - minDuration) + minDuration
      )

      return {
        "--angle": `${-angle}deg`,
        top: "-5%",
        left: `${Math.round(rLeft * 100)}%`,
        animationDelay: `${delay.toFixed(2)}s`,
        animationDuration: `${duration}s`,
      }
    })
  }, [number, minDelay, maxDelay, minDuration, maxDuration, angle])

  if (reduceMotion) return null

  return (
    <>
      {meteorStyles.map((style, idx) => (
        <span
          key={idx}
          style={style}
          className={cn(
            "animate-meteor pointer-events-none absolute size-0.5 rotate-(--angle) rounded-full bg-slate-400 text-slate-400 shadow-[0_0_0_1px_#ffffff10]",
            className
          )}
        >
          <div className="pointer-events-none absolute top-1/2 -z-10 h-px w-[50px] -translate-y-1/2 bg-linear-to-r from-current to-transparent" />
        </span>
      ))}
    </>
  )
}
