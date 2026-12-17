import { AppWindow, FileDown, FileText, Terminal, X } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { TRANSLATIONS, type Lang } from '../config/translations'
import { UI_CLASSES } from '../config/ui-dynamic-style'
import { CleanYouTubePlayer } from './CleanYouTubePlayer'

export type MediaOpenSource = 'url' | 'click'

export type MediaModalItem =
  | {
      type: 'pdf'
      url: string
      title: string
      docLang: Lang
      openSource?: MediaOpenSource
    }
  | {
      type: 'youtube'
      youtubeId: string
      title: string
      videoSlug?: string
      openSource?: MediaOpenSource
    }
  | {
      type: 'gif'
      url: string
      title: string
      openSource?: MediaOpenSource
    }
  | {
      type: 'app'
      title: string
      appUrl?: string
      thumbnail?: string
      hardware?: string
      openSource?: MediaOpenSource
    }

interface ModalCloseButtonProps {
  label: string
  onClose: () => void
  variant: 'floating' | 'headerLight' | 'headerDark'
}

/** כפתור סגירה אחיד (X) עבור כל מצבי חלון ה-Modal. */
function ModalCloseButton({ label, onClose, variant }: ModalCloseButtonProps) {
  const variantClasses =
    variant === 'floating'
      ? 'absolute top-3 end-3 z-30 inline-flex cursor-pointer items-center justify-center rounded-full border border-white/20 bg-slate-950/75 p-2 text-slate-100 transition-colors hover:border-sky-400/70 hover:bg-slate-900 hover:text-white'
      : variant === 'headerDark'
        ? 'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border border-sky-900/60 bg-[#15233C] p-1.5 text-sky-300 transition-colors hover:border-sky-700 hover:bg-[#1A2B49] hover:text-white'
        : 'inline-flex cursor-pointer items-center justify-center rounded-lg border border-border-light bg-surface-light p-1.5 text-slate-700 transition-colors hover:border-slate-500 hover:bg-surface-light-hover hover:text-slate-900 dark:border-border-dark dark:bg-surface-dark dark:text-sky-300 dark:hover:border-sky-500/60 dark:hover:bg-surface-dark-hover dark:hover:text-slate-100'

  return (
    <button
      type="button"
      onClick={onClose}
      aria-label={label}
      title={label}
      className={variantClasses}
    >
      <X className="h-4 w-4" aria-hidden="true" />
    </button>
  )
}

interface MediaModalViewerProps {
  lang: Lang
  media: MediaModalItem | null
  onClose: () => void
}

/**
 * חלון Modal מאוחד (Lightbox) המרונדר ב-createPortal ישירות אל document.body:
 * - מצב PDF: סרגל עליון נקי + תצוגת PDF בגובה 90vh.
 * - מצב YouTube: נגן CleanYouTubePlayer נקי לחלוטין עם כפתור X בפינה בלבד.
 * - מצב GIF: תצוגה מוגדלת וחדה של אנימציית ההדגמה בתוך מסגרת נקייה עם כפתור X בפינה בלבד.
 * - מצב App: מריץ iframe של אפליקציית WebAssembly/Emscripten כאשר קיים appUrl, או מציג Sandbox מוכן לחיבור עם תצוגת הממשק המוגדלת.
 * - רקע אטום מלא (bg-slate-900 / dark:bg-slate-950), נעילת גלילת רקע ושימור scrollY מדויק.
 */
export function MediaModalViewer({ lang, media, onClose }: MediaModalViewerProps) {
  const isOpen = media !== null
  const backdropRef = useRef<HTMLDivElement | null>(null)

  // נעילת גלילת html ו-body ושימור scrollY קבוע בזמן שחלון המדיה פתוח.
  useLayoutEffect(() => {
    if (!isOpen) return

    const htmlEl = window.document.documentElement
    const bodyEl = window.document.body
    const lockedScrollY = window.scrollY

    const prevHtmlOverflow = htmlEl.style.overflow
    const prevHtmlOverscroll = htmlEl.style.overscrollBehavior
    const prevBodyOverflow = bodyEl.style.overflow
    const prevBodyOverscroll = bodyEl.style.overscrollBehavior

    htmlEl.style.overflow = 'hidden'
    htmlEl.style.overscrollBehavior = 'none'
    bodyEl.style.overflow = 'hidden'
    bodyEl.style.overscrollBehavior = 'none'

    const lockWindowScroll = () => {
      if (Math.abs(window.scrollY - lockedScrollY) > 0.5) {
        window.scrollTo({ top: lockedScrollY, behavior: 'instant' })
      }
    }

    window.addEventListener('scroll', lockWindowScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', lockWindowScroll)
      htmlEl.style.overflow = prevHtmlOverflow
      htmlEl.style.overscrollBehavior = prevHtmlOverscroll
      bodyEl.style.overflow = prevBodyOverflow
      bodyEl.style.overscrollBehavior = prevBodyOverscroll
      if (Math.abs(window.scrollY - lockedScrollY) > 0.5) {
        window.scrollTo({ top: lockedScrollY, behavior: 'instant' })
      }
    }
  }, [isOpen])

  // חסימת גלילה על שכבת ה-Backdrop והאזנה למקש Escape לסגירה מיידית.
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }

    const backdropEl = backdropRef.current
    const preventBackdropScroll = (event: WheelEvent | TouchEvent) => {
      if (event.target === backdropEl) {
        event.preventDefault()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    backdropEl?.addEventListener('wheel', preventBackdropScroll, { passive: false })
    backdropEl?.addEventListener('touchmove', preventBackdropScroll, { passive: false })

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      backdropEl?.removeEventListener('wheel', preventBackdropScroll)
      backdropEl?.removeEventListener('touchmove', preventBackdropScroll)
    }
  }, [isOpen, onClose])

  if (typeof window === 'undefined' || !media) return null

  const t = TRANSLATIONS[lang].projects
  const isRtl = lang === 'he'
  const isPdf = media.type === 'pdf'
  const isGif = media.type === 'gif'
  const isApp = media.type === 'app'
  const badgeText = isPdf
    ? media.docLang === 'he'
      ? t.pdfDocLangHe
      : t.pdfDocLangEn
    : isGif
      ? t.gifDemoLabel
      : isApp
        ? t.appDemoLabel
        : t.videoDemoLabel
  const closeLabel = isPdf ? t.pdfModalClose : t.mediaModalClose

  return createPortal(
    <div
      ref={backdropRef}
      dir={isRtl ? 'rtl' : 'ltr'}
      lang={lang}
      data-testid="media-modal-backdrop"
      onWheel={(event) => event.stopPropagation()}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
      className="fixed inset-0 isolate z-[100] flex items-center justify-center overscroll-contain bg-slate-900 p-4 sm:p-8 dark:bg-slate-950"
    >
      {isPdf ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${media.title} — ${badgeText}`}
          data-media-type="pdf"
          onWheel={(event) => event.stopPropagation()}
          className="flex h-[90vh] w-full max-w-[1000px] flex-col overflow-hidden overscroll-contain rounded-2xl border border-border-light bg-surface-light shadow-2xl dark:border-border-dark dark:bg-surface-dark"
        >
          {/* סרגל עליון נקי למסמך PDF */}
          <header className="flex items-center justify-between gap-3 border-b border-border-light/80 bg-surface-light-alt px-4 py-3 sm:px-5 dark:border-border-dark dark:bg-surface-dark-alt">
            <div className="flex min-w-0 items-center gap-2.5">
              <FileText
                className="h-4 w-4 shrink-0 text-sky-700 dark:text-sky-400"
                aria-hidden="true"
              />
              <h3 className="truncate text-sm font-semibold text-slate-900 sm:text-base dark:text-slate-200">
                {media.title}
              </h3>
              <span className="font-tech-btn hidden shrink-0 rounded-full border border-border-light bg-surface-light px-2.5 py-0.5 text-[11px] font-medium text-slate-800 sm:inline-flex dark:border-slate-600 dark:bg-surface-dark-hover dark:text-sky-200">
                {badgeText}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <a
                href={media.url}
                download
                className={`${UI_CLASSES.btnSecondary} whitespace-nowrap px-3 py-1.5 text-xs`}
              >
                <FileDown
                  className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400"
                  aria-hidden="true"
                />
                <span>{t.pdfModalDownload}</span>
              </a>

              <ModalCloseButton label={closeLabel} onClose={onClose} variant="headerLight" />
            </div>
          </header>

          <div
            onWheel={(event) => event.stopPropagation()}
            className="flex-1 overscroll-contain bg-white"
          >
            <iframe
              src={`${media.url}#view=FitH&navpanes=0`}
              title={`${media.title} — ${badgeText}`}
              className="block h-full w-full border-0 bg-white"
            />
          </div>
        </div>
      ) : isGif ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${media.title} — ${badgeText}`}
          data-media-type="gif"
          onWheel={(event) => event.stopPropagation()}
          className="relative w-full max-w-[1040px] overflow-hidden overscroll-contain rounded-2xl border border-slate-700/80 bg-[#0B1220] shadow-2xl"
        >
          <ModalCloseButton label={closeLabel} onClose={onClose} variant="floating" />

          <img
            src={media.url}
            alt={`${media.title} — ${badgeText}`}
            width={800}
            height={450}
            decoding="async"
            data-testid="modal-gif-image"
            className="block aspect-video max-h-[calc(90vh-16px)] w-full bg-[#0B1220] object-contain"
          />
        </div>
      ) : isApp ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${media.title} — ${badgeText}`}
          data-media-type="app"
          onWheel={(event) => event.stopPropagation()}
          className="flex max-h-[90vh] w-full max-w-[1080px] flex-col overflow-hidden overscroll-contain rounded-2xl border border-sky-800/70 bg-[#0B1220] shadow-2xl"
        >
          {/* סרגל חלון אפליקציה נקי עם סטטוס סביבת ההרצה וכפתור סגירה */}
          <header className="flex items-center justify-between gap-3 border-b border-border-dark bg-surface-dark px-4 py-3 sm:px-5">
            <div className="flex min-w-0 items-center gap-2.5">
              <AppWindow className="h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
              <h3 className="truncate text-sm font-semibold text-slate-100 sm:text-base">
                {media.title}
              </h3>
              <span className="font-tech-btn hidden shrink-0 items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-950/60 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300 sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                {media.appUrl ? t.appLiveBadge : t.appSandboxBadge}
              </span>
            </div>

            <ModalCloseButton label={closeLabel} onClose={onClose} variant="headerDark" />
          </header>

          {media.appUrl ? (
            <div
              onWheel={(event) => event.stopPropagation()}
              className="h-[78vh] w-full overscroll-contain bg-[#060B14]"
            >
              <iframe
                src={media.appUrl}
                title={`${media.title} — ${badgeText}`}
                data-testid="modal-app-iframe"
                allow="fullscreen; clipboard-read; clipboard-write; gamepad; webgpu; cross-origin-isolated"
                sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-downloads allow-forms"
                className="block h-full w-full border-0 bg-[#060B14]"
              />
            </div>
          ) : (
            <div
              data-testid="modal-app-sandbox"
              className="flex min-h-0 flex-1 flex-col overflow-hidden bg-[#060B14]"
            >
              {media.thumbnail && (
                <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden p-3 sm:p-4">
                  <img
                    src={media.thumbnail}
                    alt={`${media.title} — ${badgeText}`}
                    width={960}
                    height={540}
                    decoding="async"
                    data-testid="modal-app-preview"
                    className="block aspect-video max-h-[60vh] w-full rounded-xl border border-sky-900/60 bg-[#0B1220] object-contain shadow-xl"
                  />
                </div>
              )}

              <div className="border-t border-border-dark bg-surface-dark-alt px-4 py-3.5 sm:px-5">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-sky-700/60 bg-sky-950/70 text-sky-300">
                    <Terminal className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <p
                      data-testid="modal-app-sandbox-status"
                      className="text-sm font-semibold text-slate-100"
                    >
                      {t.appSandboxStatus}
                    </p>
                    <p className="text-xs leading-relaxed text-slate-300">
                      {t.appSandboxHintPrefix}{' '}
                      <code
                        dir="ltr"
                        className="rounded border border-sky-800/70 bg-sky-950/80 px-1.5 py-0.5 font-mono text-[11.5px] text-sky-300"
                      >
                        public/apps/imgui-inspector/
                      </code>{' '}
                      {t.appSandboxHintMiddle}{' '}
                      <code
                        dir="ltr"
                        className="rounded border border-emerald-800/70 bg-emerald-950/70 px-1.5 py-0.5 font-mono text-[11.5px] text-emerald-300"
                      >
                        appUrl: &quot;/apps/imgui-inspector/index.html&quot;
                      </code>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${media.title} — ${badgeText}`}
          data-media-type="youtube"
          onWheel={(event) => event.stopPropagation()}
          className="relative w-full max-w-[1040px] overflow-hidden overscroll-contain rounded-2xl border border-slate-700/80 bg-black shadow-2xl"
        >
          {/* כפתור סגירה נקי בפינה בלבד ללא סרגל כותרת עליון */}
          <ModalCloseButton label={closeLabel} onClose={onClose} variant="floating" />

          <CleanYouTubePlayer
            lang={lang}
            title={media.title}
            youtubeId={media.youtubeId}
            autoplay={media.openSource === 'click'}
          />
        </div>
      )}
    </div>,
    window.document.body,
  )
}
