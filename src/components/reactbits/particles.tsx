import { useEffect, useRef } from "react"
import { cn } from "cn"
import { useIsMobile } from "@/hooks/use-mobile"
import { useReducedMotion } from "@/hooks/use-reduced-motion"

interface ParticlesProps {
  className?: string
  color?: string
  speed?: number
}

interface ParticleNode {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  alpha: number
}

/**
 * React Bits Particles background: gentle floating light dots on 2D Canvas.
 * Caps particle density on mobile and pauses animation when off-screen.
 */
export function Particles({
  className,
  color = "147, 197, 253",
  speed = 0.25,
}: ParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const isMobile = useIsMobile()
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let animationId = 0
    let isVisible = true
    const count = isMobile ? 22 : 44
    let nodes: ParticleNode[] = []

    const initNodes = (width: number, height: number) => {
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * speed,
        vy: (Math.random() - 0.5) * speed,
        radius: Math.random() * 1.6 + 0.8,
        alpha: Math.random() * 0.45 + 0.2,
      }))
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      initNodes(width, height)
    }

    const render = () => {
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      ctx.clearRect(0, 0, width, height)

      for (const node of nodes) {
        if (!reduceMotion) {
          node.x += node.vx
          node.y += node.vy
          if (node.x < 0) node.x = width
          if (node.x > width) node.x = 0
          if (node.y < 0) node.y = height
          if (node.y > height) node.y = 0
        }

        ctx.beginPath()
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${color}, ${node.alpha})`
        ctx.fill()
      }
    }

    const tick = () => {
      if (!isVisible) return
      render()
      if (!reduceMotion) {
        animationId = window.requestAnimationFrame(tick)
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const nextVisible = entries[0]?.isIntersecting ?? true
        if (nextVisible && !isVisible) {
          isVisible = true
          if (!reduceMotion) {
            animationId = window.requestAnimationFrame(tick)
          } else {
            render()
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

    render()
    if (!reduceMotion) {
      animationId = window.requestAnimationFrame(tick)
    }

    return () => {
      window.cancelAnimationFrame(animationId)
      observer.disconnect()
      window.removeEventListener("resize", resize)
    }
  }, [color, isMobile, reduceMotion, speed])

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
