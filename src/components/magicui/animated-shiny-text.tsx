import type { ComponentPropsWithoutRef, CSSProperties } from "react"
import { cn } from "cn"

export interface AnimatedShinyTextProps extends ComponentPropsWithoutRef<"span"> {
  shimmerWidth?: number
}

/** Lightweight Magic UI CSS shimmer text without JS scroll/RAF overhead. */
export function AnimatedShinyText({
  children,
  className,
  shimmerWidth = 100,
  style,
  ...props
}: AnimatedShinyTextProps) {
  return (
    <span
      style={
        {
          "--shiny-width": `${shimmerWidth}px`,
          ...style,
        } as CSSProperties
      }
      className={cn(
        "animate-shiny-text bg-linear-to-r from-transparent via-current/90 via-50% to-transparent bg-[length:var(--shiny-width)_100%] bg-clip-text bg-no-repeat [background-position:0_0]",
        className
      )}
      {...props}
    >
      {children}
    </span>
  )
}
