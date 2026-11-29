import { cn } from "cn"

import { resolveAssetUrl } from "@/config/env"

interface CourseCoverProps {
  thumbnailUrl?: string | null
  title: string
  priority?: boolean
  className?: string
  imageClassName?: string
}

/**
 * Clean 16:9 course cover image without overlay play icons or repeated titles.
 */
export function CourseCover({
  thumbnailUrl,
  title,
  priority = false,
  className,
  imageClassName,
}: CourseCoverProps) {
  if (thumbnailUrl) {
    return (
      <img
        src={resolveAssetUrl(thumbnailUrl)}
        alt={title}
        loading={priority ? "eager" : "lazy"}
        decoding={priority ? "sync" : "async"}
        fetchPriority={priority ? "high" : undefined}
        className={cn("h-full w-full object-cover", imageClassName)}
      />
    )
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative h-full w-full overflow-hidden bg-inverse",
        imageClassName,
        className
      )}
    >
      <div
        className="absolute -top-1/2 -right-1/4 h-[140%] w-[90%] rounded-full opacity-55 blur-2xl"
        style={{
          background:
            "radial-gradient(circle, color-mix(in oklab, var(--primary) 80%, transparent) 0%, transparent 70%)",
        }}
      />
      <div
        className="absolute -bottom-1/2 -left-1/4 h-[120%] w-[80%] rounded-full opacity-40 blur-2xl"
        style={{
          background:
            "radial-gradient(circle, color-mix(in oklab, var(--highlight) 70%, transparent) 0%, transparent 72%)",
        }}
      />
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.14) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
    </div>
  )
}
