import { VideoOff } from "lucide-react"
import { extractYoutubeId } from "@/utils/format"

interface YouTubePlayerProps {
  url: string | null | undefined
  title?: string
}

export function YouTubePlayer({ url, title = "Видеоурок" }: YouTubePlayerProps) {
  const videoId = extractYoutubeId(url)

  if (!videoId) {
    return (
      <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card p-6 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-muted-foreground">
          <VideoOff className="size-5" />
        </span>
        <p className="font-medium text-foreground">Видео недоступно</p>
        <p className="max-w-md text-sm text-muted-foreground">
          Ссылка на YouTube для этого урока ещё не добавлена.
        </p>
      </div>
    )
  }

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-border bg-inverse shadow-card">
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        className="absolute inset-0 h-full w-full border-0"
      />
    </div>
  )
}
