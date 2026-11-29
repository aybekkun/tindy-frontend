import { useEffect, useRef } from "react"
import { cn } from "cn"
import { useCanHover } from "@/hooks/use-hover-device"
import { useReducedMotion } from "@/hooks/use-reduced-motion"

interface SquaresProps {
  direction?: "right" | "left" | "up" | "down" | "diagonal"
  speed?: number
  borderColor?: string
  squareSize?: number
  hoverFillColor?: string
  className?: string
}

/**
 * React Bits Squares background: crisp animated geometric grid on 2D Canvas.
 * Automatically pauses when off-screen and skips pointer hover on touch devices
 * for smooth 60fps mobile performance.
 */
export function Squares({
  direction = "diagonal",
  speed = 0.35,
  borderColor = "rgba(148, 163, 184, 0.14)",
  squareSize = 44,
  hoverFillColor = "rgba(59, 130, 246, 0.18)",
  className,
}: SquaresProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const canHover = useCanHover()
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let animationId = 0
    let isVisible = true
    let offsetX = 0
    let offsetY = 0
    let hoveredCell: { x: number; y: number } | null = null

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const drawGrid = () => {
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      ctx.clearRect(0, 0, width, height)

      const startX = Math.floor(offsetX / squareSize) * squareSize
      const startY = Math.floor(offsetY / squareSize) * squareSize

      ctx.strokeStyle = borderColor
      ctx.lineWidth = 1

      for (let x = startX; x < width + squareSize; x += squareSize) {
        for (let y = startY; y < height + squareSize; y += squareSize) {
          const squareX = x - (offsetX % squareSize)
          const squareY = y - (offsetY % squareSize)

          if (
            hoveredCell &&
            Math.floor((x - startX) / squareSize) === hoveredCell.x &&
            Math.floor((y - startY) / squareSize) === hoveredCell.y
          ) {
            ctx.fillStyle = hoverFillColor
            ctx.fillRect(squareX, squareY, squareSize, squareSize)
          }

          ctx.strokeRect(squareX, squareY, squareSize, squareSize)
        }
      }

      const gradient = ctx.createRadialGradient(
        width / 2,
        height / 2,
        0,
        width / 2,
        height / 2,
        Math.hypot(width, height) * 0.55
      )
      gradient.addColorStop(0, "rgba(0, 0, 0, 0)")
      gradient.addColorStop(1, "rgba(9, 13, 24, 0.72)")
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, width, height)
    }

    const tick = () => {
      if (!isVisible) return

      if (!reduceMotion) {
        const effectiveSpeed = Math.max(speed, 0.1)
        switch (direction) {
          case "right":
            offsetX = (offsetX - effectiveSpeed + squareSize) % squareSize
            break
          case "left":
            offsetX = (offsetX + effectiveSpeed + squareSize) % squareSize
            break
          case "up":
            offsetY = (offsetY + effectiveSpeed + squareSize) % squareSize
            break
          case "down":
            offsetY = (offsetY - effectiveSpeed + squareSize) % squareSize
            break
          case "diagonal":
            offsetX = (offsetX - effectiveSpeed + squareSize) % squareSize
            offsetY = (offsetY - effectiveSpeed + squareSize) % squareSize
            break
        }
      }

      drawGrid()
      if (!reduceMotion) {
        animationId = window.requestAnimationFrame(tick)
      }
    }

    const handleMouseMove = (event: MouseEvent) => {
      if (!canHover) return
      const rect = canvas.getBoundingClientRect()
      const mouseX = event.clientX - rect.left
      const mouseY = event.clientY - rect.top
      const startX = Math.floor(offsetX / squareSize) * squareSize
      const startY = Math.floor(offsetY / squareSize) * squareSize
      hoveredCell = {
        x: Math.floor((mouseX + offsetX - startX) / squareSize),
        y: Math.floor((mouseY + offsetY - startY) / squareSize),
      }
    }

    const handleMouseLeave = () => {
      hoveredCell = null
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const nextVisible = entries[0]?.isIntersecting ?? true
        if (nextVisible && !isVisible) {
          isVisible = true
          if (!reduceMotion) {
            animationId = window.requestAnimationFrame(tick)
          } else {
            drawGrid()
          }
        } else if (!nextVisible && isVisible) {
          isVisible = false
          window.cancelAnimationFrame(animationId)
        }
      },
      { threshold: 0.01 }
    )

    resize()
    observer.observe(canvas)
    window.addEventListener("resize", resize)
    if (canHover) {
      canvas.addEventListener("mousemove", handleMouseMove)
      canvas.addEventListener("mouseleave", handleMouseLeave)
    }

    drawGrid()
    if (!reduceMotion) {
      animationId = window.requestAnimationFrame(tick)
    }

    return () => {
      window.cancelAnimationFrame(animationId)
      observer.disconnect()
      window.removeEventListener("resize", resize)
      canvas.removeEventListener("mousemove", handleMouseMove)
      canvas.removeEventListener("mouseleave", handleMouseLeave)
    }
  }, [borderColor, canHover, direction, hoverFillColor, reduceMotion, speed, squareSize])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 h-full w-full",
        className
      )}
    />
  )
}
