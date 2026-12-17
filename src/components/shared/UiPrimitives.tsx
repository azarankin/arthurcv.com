import { AppWindow, ArrowUpRight, Play, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { TRANSLATIONS, type Lang } from '../../config/translations'
import { UI_CLASSES } from '../../config/ui-dynamic-style'

interface SubViewHeaderProps {
  title: string
  closeLabel: string
  onClose: () => void
  titleTestId?: string
  closeTestId?: string
}

/**
 * שורת כותרת משותפת לדפי המשנה (יצירת קשר וקורות חיים):
 * כותרת ראשית ירוקה בולטת לצד כפתור סגירה X בצד המנוגד לפי כיוון השפה (RTL/LTR).
 */
export function SubViewHeader({
  title,
  closeLabel,
  onClose,
  titleTestId,
  closeTestId,
}: SubViewHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h2
        data-testid={titleTestId}
        className="text-2xl font-bold tracking-tight text-emerald-600 sm:text-3xl dark:text-emerald-400"
      >
        {title}
      </h2>

      <button
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
        title={closeLabel}
        data-testid={closeTestId}
        className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-sky-200/80 bg-sky-50/70 text-slate-600 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-sky-800/70 dark:bg-[#15233C] dark:text-sky-300 dark:hover:border-emerald-500/60 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-300"
      >
        <X className="h-4.5 w-4.5" aria-hidden="true" />
      </button>
    </div>
  )
}

interface ExternalLinkButtonProps {
  href: string
  label: string
  icon: ReactNode
  variant?: 'primary' | 'secondary'
  className?: string
}

/**
 * כפתור קישור חיצוני אחיד עם אייקון, טקסט וחץ פתיחה בלשונית חדשה.
 */
export function ExternalLinkButton({
  href,
  label,
  icon,
  variant = 'secondary',
  className = '',
}: ExternalLinkButtonProps) {
  const baseClass = variant === 'primary' ? UI_CLASSES.btnPrimary : UI_CLASSES.btnSecondary
  const arrowClass =
    variant === 'primary'
      ? 'h-3.5 w-3.5 opacity-85'
      : 'h-3.5 w-3.5 text-slate-400 dark:text-sky-400/70'

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${baseClass} ${className}`.trim()}
    >
      {icon}
      <span>{label}</span>
      <ArrowUpRight className={arrowClass} aria-hidden="true" />
    </a>
  )
}

interface TechTagListProps {
  items: readonly string[]
  ariaLabel?: string
  compact?: boolean
}

/**
 * רשימת תגיות טכנולוגיה בפורמט LTR עקבי (לכרטיסי פרויקטים, קורות חיים וכותרת תחתונה).
 */
export function TechTagList({ items, ariaLabel, compact = false }: TechTagListProps) {
  if (items.length === 0) return null

  return (
    <ul aria-label={ariaLabel} className={`flex flex-wrap ${compact ? 'gap-1.5' : 'gap-2'}`}>
      {items.map((tech) => (
        <li
          key={tech}
          dir="ltr"
          className={`${UI_CLASSES.pill} ${compact ? 'px-2.5 py-0.5 text-xs' : ''}`.trim()}
        >
          {tech}
        </li>
      ))}
    </ul>
  )
}

interface ProjectDiagramFrameProps {
  src: string
  alt: string
}

/**
 * מסגרת תצוגה 16:9 לדיאגרמת המערכת המרכזית של הפרויקט ברקע כהה חד.
 */
export function ProjectDiagramFrame({ src, alt }: ProjectDiagramFrameProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-sky-200/80 bg-[#09090b] dark:border-sky-800/60">
      <img
        src={src}
        alt={alt}
        width={480}
        height={270}
        loading="lazy"
        decoding="async"
        className="aspect-video w-full object-contain"
      />
    </div>
  )
}

interface ProjectGifFrameProps {
  gifUrl: string
  fallbackThumbnail?: string
  title: string
  demoLabel: string
  expandLabel: string
  isAnimatedMediaActive: boolean
  onOpen: () => void
}

/**
 * מסגרת GIF ביחס 16:9 קבוע: מרנדרת את האנימציה ב-DOM אך ורק במצב active/pre-expanded
 * עם loading="lazy", decoding="async" ו-fallback אוטומטי לתמונת ה-SVG בשגיאת טעינה.
 */
export function ProjectGifFrame({
  gifUrl,
  fallbackThumbnail,
  title,
  demoLabel,
  expandLabel,
  isAnimatedMediaActive,
  onOpen,
}: ProjectGifFrameProps) {
  const [gifError, setGifError] = useState(false)
  const showAnimatedGif = isAnimatedMediaActive && !gifError

  return (
    <div className="rounded-xl border border-border-light bg-surface-light-alt p-2.5 dark:border-border-dark dark:bg-surface-dark-alt">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`${expandLabel} — ${title}`}
        data-testid="project-gif-trigger"
        className="group relative block aspect-video w-full cursor-pointer overflow-hidden rounded-lg border border-sky-200/80 bg-[#0B1220] transition-colors hover:border-sky-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-sky-800/60 dark:hover:border-cyan-400"
      >
        {showAnimatedGif ? (
          <img
            src={gifUrl}
            alt={`${title} — ${demoLabel}`}
            width={800}
            height={450}
            loading="lazy"
            decoding="async"
            onError={() => setGifError(true)}
            data-testid="project-gif-image"
            className="block h-full w-full object-contain"
          />
        ) : (
          fallbackThumbnail && (
            <img
              src={fallbackThumbnail}
              alt={title}
              width={480}
              height={270}
              loading="lazy"
              decoding="async"
              className="block h-full w-full object-contain"
            />
          )
        )}
      </button>
    </div>
  )
}

interface ProjectAppPreviewProps {
  thumbnail?: string
  title: string
  runLabel: string
  onOpen: () => void
}

/**
 * תצוגה מקדימה לאפליקציית WebAssembly/ImGui ביחס 16:9 קבוע עם fallback אוטומטי ו-decoding="async".
 */
export function ProjectAppPreview({
  thumbnail,
  title,
  runLabel,
  onOpen,
}: ProjectAppPreviewProps) {
  const [imgError, setImgError] = useState(false)

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${runLabel} — ${title}`}
      data-testid="app-preview-trigger"
      className="group relative block aspect-video w-full cursor-pointer overflow-hidden rounded-xl border border-sky-200/80 bg-[#09090b] transition-colors hover:border-sky-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-sky-800/60 dark:hover:border-cyan-400"
    >
      {thumbnail && !imgError ? (
        <img
          src={thumbnail}
          alt={title}
          width={960}
          height={540}
          loading="eager"
          decoding="async"
          onError={() => setImgError(true)}
          data-testid="app-preview-image"
          className="block h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-[#0B1220] text-sky-400">
          <AppWindow className="h-10 w-10" aria-hidden="true" />
        </div>
      )}
    </button>
  )
}

interface ProjectVideoFacadeProps {
  lang: Lang
  title: string
  youtubeId: string
  fallbackThumbnail?: string
  onPlay: () => void
}

/**
 * תצוגת YouTube Facade נקייה בכרטיס הפרויקט (ללא טעינת iframe מראש וללא כפתורי יוטיוב עמוסים):
 * מציגה תמונת Thumbnail ביחס 16:9 עם נפילה אוטומטית לתמונת הפרויקט וכפתור הפעלה מרכזי.
 */
export function ProjectVideoFacade({
  lang,
  title,
  youtubeId,
  fallbackThumbnail,
  onPlay,
}: ProjectVideoFacadeProps) {
  const t = TRANSLATIONS[lang].projects
  const [useFallback, setUseFallback] = useState(false)

  const ytThumbUrl = `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`
  const imgSrc = useFallback && fallbackThumbnail ? fallbackThumbnail : ytThumbUrl

  return (
    <button
      type="button"
      onClick={onPlay}
      aria-label={`${t.playVideo} — ${title}`}
      data-testid="youtube-facade"
      className="group relative block aspect-video w-full cursor-pointer overflow-hidden rounded-xl border border-sky-200/80 bg-[#09090b] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-sky-800/60"
    >
      <img
        src={imgSrc}
        alt={title}
        width={480}
        height={270}
        loading="lazy"
        decoding="async"
        onError={() => {
          if (!useFallback && fallbackThumbnail) {
            setUseFallback(true)
          }
        }}
        className={`h-full w-full transition-transform duration-300 group-hover:scale-[1.03] ${
          useFallback ? 'object-contain' : 'object-cover'
        }`}
      />

      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-950/25 transition-colors duration-200 group-hover:bg-slate-950/15"
      >
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-sky-600/95 text-white shadow-xl ring-4 ring-white/25 transition-transform duration-200 group-hover:scale-105 dark:bg-sky-500 dark:text-slate-950">
          <Play className="h-6 w-6 translate-x-0.5 fill-current" />
        </span>
      </span>
    </button>
  )
}
