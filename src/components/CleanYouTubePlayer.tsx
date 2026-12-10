import { Pause, Play } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { TRANSLATIONS, type Lang } from '../i18n/translations'

interface YTPlayerInstance {
  playVideo: () => void
  pauseVideo: () => void
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void
  getCurrentTime: () => number
  getDuration: () => number
  getIframe: () => HTMLIFrameElement
  destroy: () => void
}

interface YTPlayerEvent {
  target: YTPlayerInstance
  data: number
}

interface YTPlayerOptions {
  videoId: string
  width?: string | number
  height?: string | number
  host?: string
  playerVars?: Record<string, string | number>
  events?: {
    onReady?: (event: YTPlayerEvent) => void
    onStateChange?: (event: YTPlayerEvent) => void
  }
}

interface YTNamespace {
  Player: new (element: HTMLElement, options: YTPlayerOptions) => YTPlayerInstance
  PlayerState: {
    UNSTARTED: number
    ENDED: number
    PLAYING: number
    PAUSED: number
    BUFFERING: number
    CUED: number
  }
}

declare global {
  interface Window {
    YT?: YTNamespace
    onYouTubeIframeAPIReady?: () => void
  }
}

let ytApiPromise: Promise<YTNamespace> | null = null

/**
 * טוען באופן יחידאי (Singleton) את סקריפט ה-YouTube IFrame Player API ומחזיר Promise לאובייקט YT.
 */
function loadYouTubeIframeApi(): Promise<YTNamespace> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window is unavailable'))
  }
  if (window.YT?.Player) {
    return Promise.resolve(window.YT)
  }
  if (ytApiPromise) {
    return ytApiPromise
  }

  ytApiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const prevCallback = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      prevCallback?.()
      if (window.YT?.Player) {
        resolve(window.YT)
      }
    }

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]',
    )
    if (!existingScript) {
      const script = document.createElement('script')
      script.src = 'https://www.youtube.com/iframe_api'
      script.async = true
      script.onerror = () => {
        ytApiPromise = null
        reject(new Error('Failed to load YouTube IFrame API'))
      }
      document.head.appendChild(script)
    }
  })

  return ytApiPromise
}

/** מעצב שניות לפורמט `M:SS` או `H:MM:SS` עבור תצוגת פס ההתקדמות. */
function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const total = Math.floor(seconds)
  const hrs = Math.floor(total / 3600)
  const mins = Math.floor((total % 3600) / 60)
  const secs = total % 60
  const paddedSecs = String(secs).padStart(2, '0')
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${paddedSecs}`
  }
  return `${mins}:${paddedSecs}`
}

interface CleanYouTubePlayerProps {
  lang: Lang
  title: string
  youtubeId: string
  autoplay?: boolean
}

/**
 * נגן YouTube מותאם אישית ונקי לחלוטין על בסיס YouTube IFrame Player API:
 * - טוען iframe עם controls=0, pointer-events-none וללא allowFullScreen כדי לחסום לחלוטין את ממשק YouTube.
 * - מציג אך ורק כפתור Play/Pause מרכזי (נעלם בזמן ניגון) ופס גלילה (Seek Bar) נקי בתחתית עם זמן נוכחי וזמן כולל.
 */
export function CleanYouTubePlayer({
  lang,
  title,
  youtubeId,
  autoplay = true,
}: CleanYouTubePlayerProps) {
  const t = TRANSLATIONS[lang].projects
  const playerHostRef = useRef<HTMLDivElement | null>(null)
  const playerRef = useRef<YTPlayerInstance | null>(null)
  const isSeekingRef = useRef(false)
  const hideControlsTimerRef = useRef<number | null>(null)

  const [isReady, setIsReady] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [hasStarted, setHasStarted] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [controlsVisible, setControlsVisible] = useState(true)

  const clearHideTimer = useCallback(() => {
    if (hideControlsTimerRef.current !== null) {
      window.clearTimeout(hideControlsTimerRef.current)
      hideControlsTimerRef.current = null
    }
  }, [])

  /** מציג זמנית את כפתור ההשהיה ופס ההתקדמות בריחוף עכבר ומעלים אותם אוטומטית במהלך ניגון. */
  const revealControlsTemporarily = useCallback(
    (currentlyPlaying: boolean) => {
      setControlsVisible(true)
      clearHideTimer()
      if (currentlyPlaying) {
        hideControlsTimerRef.current = window.setTimeout(() => {
          setControlsVisible(false)
          hideControlsTimerRef.current = null
        }, 1800)
      }
    },
    [clearHideTimer],
  )

  useEffect(() => {
    let cancelled = false

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled || !playerHostRef.current) return

        // יוצר אלמנט ייעודי פנימי כך ש-YT.Player יחליף רק אותו ב-iframe בלי לפגוע ב-React node.
        const mountNode = document.createElement('div')
        mountNode.className = 'h-full w-full'
        playerHostRef.current.replaceChildren(mountNode)

        const player = new YT.Player(mountNode, {
          videoId: youtubeId,
          width: '100%',
          height: '100%',
          host: 'https://www.youtube-nocookie.com',
          playerVars: {
            autoplay: autoplay ? 1 : 0,
            controls: 0,
            disablekb: 1,
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            iv_load_policy: 3,
            fs: 0,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (cancelled) return
              const iframe = event.target.getIframe()
              iframe.setAttribute('title', `${title} — ${t.videoDemoLabel}`)
              iframe.removeAttribute('allowfullscreen')
              iframe.className = 'pointer-events-none block h-full w-full border-0 bg-black'

              const totalSec = event.target.getDuration()
              if (totalSec > 0) setDuration(totalSec)
              setIsReady(true)
              if (autoplay) {
                event.target.playVideo()
              }
            },
            onStateChange: (event) => {
              if (cancelled) return
              const state = event.data
              const totalSec = event.target.getDuration()
              if (Number.isFinite(totalSec) && totalSec > 0) {
                setDuration(totalSec)
              }

              if (state === YT.PlayerState.PLAYING) {
                setHasStarted(true)
                setIsPlaying(true)
                revealControlsTemporarily(true)
              } else if (state === YT.PlayerState.PAUSED) {
                setIsPlaying(false)
                clearHideTimer()
                setControlsVisible(true)
              } else if (state === YT.PlayerState.ENDED) {
                // מחזיר להתחלה ומשהה כדי שיוטיוב לא יציג כרטיסיות המלצה בסיום הווידאו.
                event.target.seekTo(0, true)
                event.target.pauseVideo()
                setHasStarted(false)
                setIsPlaying(false)
                setCurrentTime(0)
                clearHideTimer()
                setControlsVisible(true)
              }
            },
          },
        })

        playerRef.current = player
      })
      .catch(() => {
        // במקרה שאין גישה ל-API (למשל אופליין), שומר על מצב מושהה ללא קריסה.
      })

    return () => {
      cancelled = true
      clearHideTimer()
      try {
        playerRef.current?.destroy()
      } catch {
        // התעלם משגיאות ניקוי אם ה-iframe כבר הוסר מה-DOM.
      }
      playerRef.current = null
    }
  }, [autoplay, clearHideTimer, revealControlsTemporarily, t.videoDemoLabel, title, youtubeId])

  // עדכון רציף של מיקום פס ההתקדמות במהלך הניגון.
  useEffect(() => {
    if (!isPlaying) return

    const timer = window.setInterval(() => {
      const player = playerRef.current
      if (!player || isSeekingRef.current) return
      const now = player.getCurrentTime()
      const total = player.getDuration()
      if (Number.isFinite(now)) setCurrentTime(now)
      if (Number.isFinite(total) && total > 0) setDuration(total)
    }, 250)

    return () => window.clearInterval(timer)
  }, [isPlaying])

  const handleTogglePlay = () => {
    const player = playerRef.current
    if (!player || !isReady) return
    if (isPlaying) {
      player.pauseVideo()
    } else {
      player.playVideo()
    }
  }

  const handleSeekStart = () => {
    isSeekingRef.current = true
  }

  const handleSeekInput = (nextSeconds: number) => {
    setCurrentTime(nextSeconds)
    playerRef.current?.seekTo(nextSeconds, true)
  }

  const handleSeekCommit = () => {
    isSeekingRef.current = false
    revealControlsTemporarily(isPlaying)
  }

  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0
  const showOverlay = !isPlaying || controlsVisible

  return (
    <div
      data-testid="clean-youtube-player"
      data-autoplay={autoplay ? '1' : '0'}
      onMouseMove={() => revealControlsTemporarily(isPlaying)}
      onMouseLeave={() => {
        if (isPlaying) {
          clearHideTimer()
          setControlsVisible(false)
        }
      }}
      onWheel={(event) => event.stopPropagation()}
      className="relative aspect-video max-h-[calc(90vh-16px)] w-full overflow-hidden bg-black select-none"
    >
      {/* מיכל ה-iframe של YouTube (חוסם כל אינטראקציית עכבר ישירה עם ממשק YouTube) */}
      <div
        ref={playerHostRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* תמונת רקע נקייה המכסה את ה-iframe לפני תחילת הניגון ובסיומו כך שממשק YouTube לא נחשף */}
      {!hasStarted && (
        <img
          src={`https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`}
          alt={title}
          width={480}
          height={360}
          loading="eager"
          decoding="async"
          className="pointer-events-none absolute inset-0 z-[5] h-full w-full object-cover"
        />
      )}

      {/* אזור לחיצה שקוף על כל שטח הווידאו להפעלה/השהיה נקייה */}
      <button
        type="button"
        onClick={handleTogglePlay}
        aria-label={isPlaying ? t.videoPause : t.videoPlay}
        data-testid="video-stage-toggle"
        className="absolute inset-0 z-10 flex cursor-pointer items-center justify-center focus:outline-none"
      >
        <span
          className={`flex h-16 w-16 items-center justify-center rounded-full bg-slate-950/75 text-white shadow-2xl ring-2 ring-white/30 transition-all duration-200 hover:scale-105 hover:bg-sky-600/90 ${
            showOverlay ? 'scale-100 opacity-100' : 'pointer-events-none scale-95 opacity-0'
          }`}
        >
          {isPlaying ? (
            <Pause className="h-7 w-7 fill-current" aria-hidden="true" />
          ) : (
            <Play className="h-7 w-7 translate-x-0.5 fill-current" aria-hidden="true" />
          )}
        </span>
      </button>

      {/* פס התקדמות וגלילה (Seek Bar) מינימליסטי ונקי בתחתית בלבד */}
      <div
        dir="ltr"
        onClick={(event) => event.stopPropagation()}
        className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent px-4 pt-8 pb-3.5 transition-opacity duration-200 ${
          showOverlay ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <div className="flex items-center gap-3">
          <span
            data-testid="video-current-time"
            className="font-tech-btn min-w-[40px] text-end text-xs font-medium text-slate-100 tabular-nums"
          >
            {formatTime(currentTime)}
          </span>

          <div className="relative flex flex-1 items-center">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/25">
              <div
                className="h-full rounded-full bg-sky-400 transition-[width] duration-100"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={duration > 0 ? duration : 100}
              step={0.1}
              value={currentTime}
              aria-label={t.videoSeek}
              data-testid="video-seek-bar"
              onPointerDown={handleSeekStart}
              onMouseDown={handleSeekStart}
              onTouchStart={handleSeekStart}
              onChange={(event) => handleSeekInput(Number(event.target.value))}
              onPointerUp={handleSeekCommit}
              onMouseUp={handleSeekCommit}
              onTouchEnd={handleSeekCommit}
              onBlur={handleSeekCommit}
              onKeyUp={handleSeekCommit}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </div>

          <span
            data-testid="video-duration-time"
            className="font-tech-btn min-w-[40px] text-xs font-medium text-slate-300 tabular-nums"
          >
            {formatTime(duration)}
          </span>
        </div>
      </div>
    </div>
  )
}
