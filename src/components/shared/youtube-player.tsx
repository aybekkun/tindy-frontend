import { useEffect, useRef, useState } from "react"
import { Play, RotateCcw, VideoOff } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useTranslation } from "@/hooks/use-translation"
import { extractYoutubeId, formatDurationClock } from "@/utils/format"

interface YouTubePlayerApi {
  destroy: () => void
  getCurrentTime: () => number
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void
  playVideo: () => void
}

interface YouTubeGlobal {
  Player: new (
    element: HTMLElement,
    options: {
      videoId: string
      host?: string
      playerVars?: Record<string, string | number>
      events?: {
        onReady?: (event: { target: YouTubePlayerApi }) => void
        onStateChange?: (event: {
          data: number
          target: YouTubePlayerApi
        }) => void
      }
    }
  ) => YouTubePlayerApi
  PlayerState: {
    PLAYING: number
    PAUSED: number
    ENDED: number
  }
}

declare global {
  interface Window {
    YT?: YouTubeGlobal
    onYouTubeIframeAPIReady?: () => void
  }
}

let ytApiPromise: Promise<YouTubeGlobal | null> | null = null

function loadYoutubeIframeApi(): Promise<YouTubeGlobal | null> {
  if (typeof window === "undefined") return Promise.resolve(null)
  if (window.YT?.Player) return Promise.resolve(window.YT)
  if (ytApiPromise) return ytApiPromise

  ytApiPromise = new Promise<YouTubeGlobal | null>((resolve) => {
    let settled = false
    const finish = (yt: YouTubeGlobal | null) => {
      if (settled) return
      settled = true
      if (!yt) {
        ytApiPromise = null
      }
      resolve(yt)
    }

    const prevCallback = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      prevCallback?.()
      finish(window.YT?.Player ? window.YT : null)
    }

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]'
    )
    if (!existing) {
      const script = document.createElement("script")
      script.src = "https://www.youtube.com/iframe_api"
      script.async = true
      script.onerror = () => {
        script.remove()
        finish(null)
      }
      document.head.appendChild(script)
    }

    window.setTimeout(() => {
      finish(window.YT?.Player ? window.YT : null)
    }, 8000)
  })

  return ytApiPromise
}

export interface YouTubePlayerProps {
  url: string | null | undefined
  title?: string
  initialSeconds?: number
  seekRequest?: { seconds: number; nonce: number } | null
  onTimeUpdate?: (seconds: number) => void
}

export function YouTubePlayer({
  url,
  title,
  initialSeconds = 0,
  seekRequest = null,
  onTimeUpdate,
}: YouTubePlayerProps) {
  const { t } = useTranslation()
  const resolvedTitle = title ?? t("player.defaultTitle")
  const videoId = extractYoutubeId(url)
  const mountRef = useRef<HTMLDivElement | null>(null)
  const playerRef = useRef<YouTubePlayerApi | null>(null)
  const initialStart = initialSeconds >= 5 ? initialSeconds : 0
  const startSecondsForInitRef = useRef(initialStart)
  const onTimeUpdateRef = useRef(onTimeUpdate)
  const [dismissedResume, setDismissedResume] = useState(false)
  const [isPlayerActivated, setIsPlayerActivated] = useState(false)
  const [apiFailed, setApiFailed] = useState(false)
  const [useFallbackThumb, setUseFallbackThumb] = useState(false)

  const isActivated = isPlayerActivated || seekRequest !== null

  useEffect(() => {
    onTimeUpdateRef.current = onTimeUpdate
  }, [onTimeUpdate])

  useEffect(() => {
    if (seekRequest) {
      startSecondsForInitRef.current = seekRequest.seconds
    }
  }, [seekRequest])

  useEffect(() => {
    if (!isActivated || !videoId || !mountRef.current) return

    let disposed = false
    let intervalId: number | null = null
    const container = mountRef.current
    container.innerHTML = ""
    const targetEl = document.createElement("div")
    targetEl.className = "h-full w-full"
    container.appendChild(targetEl)

    const clearTicker = () => {
      if (intervalId !== null) {
        window.clearInterval(intervalId)
        intervalId = null
      }
    }

    void loadYoutubeIframeApi().then((YT) => {
      if (disposed) return
      if (!YT?.Player) {
        setApiFailed(true)
        return
      }
      setApiFailed(false)

      const startSec = Math.max(0, Math.floor(startSecondsForInitRef.current))
      const player = new YT.Player(targetEl, {
        videoId,
        host: "https://www.youtube-nocookie.com",
        playerVars: {
          autoplay: 1,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          ...(startSec >= 5 ? { start: startSec } : {}),
        },
        events: {
          onReady: (event) => {
            const iframe = container.querySelector("iframe")
            if (iframe) {
              iframe.title = resolvedTitle
              iframe.className = "absolute inset-0 h-full w-full border-0"
              iframe.setAttribute(
                "referrerpolicy",
                "strict-origin-when-cross-origin"
              )
              iframe.setAttribute("allowfullscreen", "")
            }
            playerRef.current = event.target
          },
          onStateChange: (event) => {
            const playing = event.data === YT.PlayerState.PLAYING
            const pausedOrEnded =
              event.data === YT.PlayerState.PAUSED ||
              event.data === YT.PlayerState.ENDED

            if (playing) {
              clearTicker()
              const current = Math.floor(event.target.getCurrentTime())
              if (current >= 0) onTimeUpdateRef.current?.(current)
              intervalId = window.setInterval(() => {
                const sec = Math.floor(event.target.getCurrentTime())
                if (sec >= 0) onTimeUpdateRef.current?.(sec)
              }, 10_000)
            } else if (pausedOrEnded) {
              clearTicker()
              const sec = Math.floor(event.target.getCurrentTime())
              if (sec >= 0) onTimeUpdateRef.current?.(sec)
            }
          },
        },
      })

      playerRef.current = player
    })

    return () => {
      disposed = true
      clearTicker()
      try {
        playerRef.current?.destroy()
      } catch {
        // Ignore cleanup error if iframe already detached
      }
      playerRef.current = null
    }
  }, [isActivated, videoId, resolvedTitle])

  useEffect(() => {
    if (!seekRequest || !playerRef.current) return
    try {
      playerRef.current.seekTo(seekRequest.seconds, true)
      playerRef.current.playVideo()
      onTimeUpdateRef.current?.(seekRequest.seconds)
    } catch {
      // Player may still be initializing
    }
  }, [seekRequest])

  if (!videoId) {
    return (
      <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card p-6 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-muted-foreground">
          <VideoOff className="size-5" />
        </span>
        <p className="font-medium text-foreground">
          {t("player.unavailableTitle")}
        </p>
        <p className="max-w-md text-sm text-muted-foreground">
          {t("player.unavailableDesc")}
        </p>
      </div>
    )
  }

  const showResumedBanner =
    initialStart >= 5 && !dismissedResume && seekRequest === null

  const fallbackStart =
    seekRequest?.seconds ?? (dismissedResume ? 0 : initialStart)

  const handleRestart = () => {
    startSecondsForInitRef.current = 0
    if (playerRef.current) {
      playerRef.current.seekTo(0, true)
      playerRef.current.playVideo()
    } else {
      setIsPlayerActivated(true)
    }
    setDismissedResume(true)
    onTimeUpdateRef.current?.(0)
  }

  return (
    <div className="space-y-2">
      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border bg-inverse">
        {!isActivated ? (
          <button
            type="button"
            onClick={() => setIsPlayerActivated(true)}
            aria-label={t("player.playAria", { title: resolvedTitle })}
            className="group relative flex h-full w-full cursor-pointer items-center justify-center overflow-hidden bg-inverse text-white focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
          >
            <img
              src={
                useFallbackThumb
                  ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
                  : `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`
              }
              alt={resolvedTitle}
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              onError={() => setUseFallbackThumb(true)}
              onLoad={(e) => {
                if (!useFallbackThumb && e.currentTarget.naturalWidth <= 120) {
                  setUseFallbackThumb(true)
                }
              }}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-black/25 transition-colors group-hover:bg-black/35"
            />
            <span
              aria-hidden="true"
              className="relative z-10 flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform duration-200 group-hover:scale-105"
            >
              <Play className="size-7 translate-x-0.5 fill-current" />
            </span>
          </button>
        ) : apiFailed ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1${
              fallbackStart >= 5 ? `&start=${Math.floor(fallbackStart)}` : ""
            }`}
            title={resolvedTitle}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : (
          <div ref={mountRef} className="absolute inset-0 h-full w-full" />
        )}
      </div>

      {showResumedBanner && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground">
          <span>
            {isActivated ? t("player.resumedFrom") : t("player.stoppedAt")}
            <strong className="font-mono text-foreground">
              {formatDurationClock(initialStart)}
            </strong>
          </span>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={handleRestart}
          >
            <RotateCcw className="size-3.5" />
            {t("player.watchFromStart")}
          </Button>
        </div>
      )}
    </div>
  )
}
