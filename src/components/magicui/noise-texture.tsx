import { cn } from "cn"

interface NoiseTextureProps {
  className?: string
  patternSize?: number
  patternAlpha?: number
}

/**
 * Magic UI NoiseTexture overlay.
 * Tiles a compact fractalNoise SVG pattern once so mobile browsers never
 * re-run feTurbulence shaders across full-viewport containers on scroll.
 */
export function NoiseTexture({
  className,
  patternSize = 180,
  patternAlpha = 0.09,
}: NoiseTextureProps) {
  const svgTile = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${patternSize}' height='${patternSize}' viewBox='0 0 ${patternSize} ${patternSize}'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E")`

  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 -z-10", className)}
      style={{
        backgroundImage: svgTile,
        backgroundRepeat: "repeat",
        backgroundSize: `${patternSize}px ${patternSize}px`,
        opacity: patternAlpha,
      }}
    />
  )
}
