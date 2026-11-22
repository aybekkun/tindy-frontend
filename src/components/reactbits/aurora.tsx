import { cn } from "cn"

interface AuroraProps {
  className?: string
}

/**
 * React Bits style soft Aurora background tuned for modern dark course banners.
 * Pure GPU-composited radial gradients (zero WebGL shader load on mobile).
 */
export function Aurora({ className }: AuroraProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-inverse",
        className
      )}
    >
      <div
        className="absolute -top-1/3 -left-1/4 h-[85%] w-[75%] rounded-full opacity-55 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, color-mix(in oklab, var(--primary) 75%, transparent) 0%, transparent 70%)",
        }}
      />
      <div
        className="absolute -right-1/4 -bottom-1/3 h-[85%] w-[75%] rounded-full opacity-45 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, color-mix(in oklab, var(--highlight) 65%, transparent) 0%, transparent 72%)",
        }}
      />
      <div
        className="absolute top-1/4 right-1/4 h-[55%] w-[45%] rounded-full opacity-30 blur-2xl"
        style={{
          background:
            "radial-gradient(circle, color-mix(in oklab, var(--brand) 60%, transparent) 0%, transparent 70%)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, transparent 0%, color-mix(in oklab, var(--inverse) 65%, transparent) 100%)",
        }}
      />
    </div>
  )
}
