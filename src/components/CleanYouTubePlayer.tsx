import { useState } from 'react'
import type { Lang } from '../config/translations'
import { TRANSLATIONS } from '../config/translations'

interface CleanYouTubePlayerProps {
  lang: Lang
  title: string
  youtubeId: string
  autoplay?: boolean
}

/**
 * נגן YouTube תקני בתוך חלון ה-Modal:
 * - קורא ומנקה את דגל `sessionStorage.allowVideoAutoplay` בעת העלייה.
 * - בלחיצה פנימית מתוך האתר (`autoplay === true` או דגל `sessionStorage`), מפעיל `autoplay=1&enablejsapi=1`.
 * - בכניסה ישירה מ-URL חיצוני או ברענון דף, נשאר מושהה (`autoplay=0&enablejsapi=1`).
 */
export function CleanYouTubePlayer({
  lang,
  title,
  youtubeId,
  autoplay = false,
}: CleanYouTubePlayerProps) {
  const t = TRANSLATIONS[lang].projects

  const [shouldAutoplay] = useState<boolean>(() => {
    let fromSession = false
    try {
      fromSession = window.sessionStorage.getItem('allowVideoAutoplay') === '1'
      if (fromSession) {
        window.sessionStorage.removeItem('allowVideoAutoplay')
      }
    } catch {
      // Ignore storage access restrictions
    }
    return autoplay || fromSession
  })

  const embedUrl = `https://www.youtube.com/embed/${youtubeId}?autoplay=${shouldAutoplay ? 1 : 0}&enablejsapi=1`

  return (
    <div
      data-testid="clean-youtube-player"
      data-autoplay={shouldAutoplay ? '1' : '0'}
      onWheel={(event) => event.stopPropagation()}
      className="relative aspect-video max-h-[calc(90vh-16px)] w-full overflow-hidden bg-black"
    >
      <iframe
        src={embedUrl}
        title={`${title} — ${t.videoDemoLabel}`}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        className="block h-full w-full border-0 bg-black"
      />
    </div>
  )
}
