import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useCallback, useEffect, useRef, type RefObject } from 'react'
import type { ProjectItem } from '../hooks/useProjects'
import { TRANSLATIONS, type Lang } from '../config/translations'

type ScrollDirection = 'left' | 'right'

const CARD_STEP_PX = 266
const HOVER_SCROLL_SPEED_PX_PER_SEC = 340
const CAROUSEL_SYNC_DEBOUNCE_MS = 80

interface ProjectCarouselProps {
  lang: Lang
  projects: readonly ProjectItem[]
  activeSlug: string
  pinnedSlug?: string | null
  onSelectProject: (slug: string) => void
  stickyRef?: RefObject<HTMLDivElement | null>
}

/**
 * Sticky horizontal project carousel with 16:9 SVG thumbnails, full-height arrow handles, and Sky/Navy palette.
 */
export function ProjectCarousel({
  lang,
  projects,
  activeSlug,
  pinnedSlug,
  onSelectProject,
  stickyRef,
}: ProjectCarouselProps) {
  const t = TRANSLATIONS[lang].projects
  const scrollContainerRef = useRef<HTMLDivElement | null>(null)
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  const hoverRafRef = useRef<number | null>(null)
  const lastFrameTimeRef = useRef<number | null>(null)
  const subpixelCarryRef = useRef(0)
  const lastTouchTimeRef = useRef(0)
  const snapRestoreTimerRef = useRef<number | null>(null)

  const clearSnapRestoreTimer = () => {
    if (snapRestoreTimerRef.current !== null) {
      window.clearTimeout(snapRestoreTimerRef.current)
      snapRestoreTimerRef.current = null
    }
  }

  useEffect(() => {
    if (!pinnedSlug) return
    const container = scrollContainerRef.current
    if (!container) return
    const isLandscapeVertical = window.matchMedia(
      '(max-width: 1023px) and (orientation: landscape)',
    ).matches
    container.scrollTo(
      isLandscapeVertical ? { top: 0, behavior: 'smooth' } : { left: 0, behavior: 'smooth' },
    )
  }, [pinnedSlug])

  const restoreScrollStyles = useCallback(() => {
    const container = scrollContainerRef.current
    if (!container) return
    container.style.scrollSnapType = ''
    container.style.scrollBehavior = ''
  }, [])

  const stopHoverScroll = useCallback(() => {
    if (hoverRafRef.current !== null) {
      window.cancelAnimationFrame(hoverRafRef.current)
      hoverRafRef.current = null
    }
    lastFrameTimeRef.current = null
    subpixelCarryRef.current = 0
  }, [])

  useEffect(() => {
    return () => {
      stopHoverScroll()
      clearSnapRestoreTimer()
    }
  }, [stopHoverScroll])

  const dir = lang === 'he' ? 'rtl' : 'ltr'
  const prevLangRef = useRef<Lang>(lang)

  // Re-align the active card horizontally on language switch, or after an 80ms debounce ONLY if hidden outside the visible carousel viewport.
  useEffect(() => {
    const langChanged = prevLangRef.current !== lang
    prevLangRef.current = lang

    let rafId: number | null = null
    let debounceTimer: number | null = null

    if (langChanged) {
      rafId = window.requestAnimationFrame(() => {
        const container = scrollContainerRef.current
        const activeItem = itemRefs.current[activeSlug]
        if (!container || !activeItem) return

        clearSnapRestoreTimer()
        container.style.scrollSnapType = 'none'
        container.style.scrollBehavior = 'auto'

        if (activeSlug === projects[0]?.slug) {
          container.scrollLeft = 0
        } else {
          const itemRect = activeItem.getBoundingClientRect()
          const containerRect = container.getBoundingClientRect()
          const delta =
            itemRect.left - containerRect.left - (containerRect.width - itemRect.width) / 2
          container.scrollLeft += delta
        }

        window.requestAnimationFrame(() => {
          restoreScrollStyles()
        })
      })

      return () => {
        if (rafId !== null) window.cancelAnimationFrame(rafId)
      }
    }

    debounceTimer = window.setTimeout(() => {
      rafId = window.requestAnimationFrame(() => {
        const container = scrollContainerRef.current
        const activeItem = itemRefs.current[activeSlug]
        if (!container || !activeItem) return

        const itemRect = activeItem.getBoundingClientRect()
        const containerRect = container.getBoundingClientRect()
        const isLandscapeVertical = window.matchMedia(
          '(max-width: 1023px) and (orientation: landscape)',
        ).matches

        if (isLandscapeVertical) {
          const isVerticallyVisible =
            itemRect.top >= containerRect.top - 1 && itemRect.bottom <= containerRect.bottom + 1
          if (isVerticallyVisible) return
          const deltaY =
            itemRect.top < containerRect.top
              ? itemRect.top - containerRect.top - 8
              : itemRect.bottom - containerRect.bottom + 8
          if (Math.abs(deltaY) > 2) {
            container.scrollBy({ top: deltaY, behavior: 'smooth' })
          }
          return
        }

        // אם הכרטיס הפעיל כבר נראה במלואו במסגרת הקרוסלה — אל תבצע שום גלילה אופקית.
        const isFullyVisible =
          itemRect.left >= containerRect.left - 1 &&
          itemRect.right <= containerRect.right + 1
        if (isFullyVisible) return

        const edgePadding = 8
        let delta = 0
        if (itemRect.left < containerRect.left) {
          delta = itemRect.left - containerRect.left - edgePadding
        } else if (itemRect.right > containerRect.right) {
          delta = itemRect.right - containerRect.right + edgePadding
        }

        if (Math.abs(delta) > 2) {
          container.scrollBy({ left: delta, behavior: 'smooth' })
        }
      })
    }, CAROUSEL_SYNC_DEBOUNCE_MS)

    return () => {
      if (debounceTimer !== null) window.clearTimeout(debounceTimer)
      if (rafId !== null) window.cancelAnimationFrame(rafId)
    }
  }, [activeSlug, lang, projects, restoreScrollStyles])

  const startHoverScroll = (direction: ScrollDirection) => {
    if (Date.now() - lastTouchTimeRef.current < 800) return
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      return
    }

    const container = scrollContainerRef.current
    if (!container) return

    clearSnapRestoreTimer()
    stopHoverScroll()

    container.style.scrollSnapType = 'none'
    container.style.scrollBehavior = 'auto'

    const tick = (timestamp: number) => {
      const currentContainer = scrollContainerRef.current
      if (!currentContainer) {
        stopHoverScroll()
        return
      }

      if (lastFrameTimeRef.current === null) {
        lastFrameTimeRef.current = timestamp
      }

      const dtSec = Math.min((timestamp - lastFrameTimeRef.current) / 1000, 0.05)
      lastFrameTimeRef.current = timestamp

      const sign = direction === 'left' ? -1 : 1
      const rawStep =
        sign * HOVER_SCROLL_SPEED_PX_PER_SEC * dtSec + subpixelCarryRef.current
      const intStep = Math.trunc(rawStep)
      subpixelCarryRef.current = rawStep - intStep

      if (intStep !== 0) {
        const before = currentContainer.scrollLeft
        currentContainer.scrollLeft = before + intStep
        if (currentContainer.scrollLeft === before) {
          stopHoverScroll()
          return
        }
      }

      hoverRafRef.current = window.requestAnimationFrame(tick)
    }

    hoverRafRef.current = window.requestAnimationFrame(tick)
  }

  const scrollByOneCard = (direction: ScrollDirection) => {
    stopHoverScroll()
    clearSnapRestoreTimer()

    const container = scrollContainerRef.current
    if (!container) return

    container.style.scrollSnapType = 'none'
    container.style.scrollBehavior = 'smooth'

    const delta = direction === 'left' ? -CARD_STEP_PX : CARD_STEP_PX
    container.scrollBy({ left: delta, behavior: 'smooth' })

    snapRestoreTimerRef.current = window.setTimeout(() => {
      restoreScrollStyles()
    }, 450)
  }

  const startDirection: ScrollDirection = lang === 'he' ? 'right' : 'left'
  const endDirection: ScrollDirection = lang === 'he' ? 'left' : 'right'

  const handleTouchMark = () => {
    lastTouchTimeRef.current = Date.now()
    stopHoverScroll()
    restoreScrollStyles()
  }

  const arrowButtonClasses =
    'inline-flex w-11 shrink-0 cursor-pointer items-center justify-center self-stretch rounded-xl border border-border-light bg-surface-light-alt text-slate-800 transition-colors hover:border-slate-500 hover:bg-surface-light-hover hover:text-sky-700 active:scale-[0.98] dark:border-border-dark dark:bg-surface-dark-alt dark:text-sky-300 dark:hover:border-sky-500/60 dark:hover:bg-surface-dark-hover dark:hover:text-sky-200'

  return (
    <div
      ref={stickyRef}
      dir={dir}
      data-testid="project-carousel-sticky"
      className="sticky top-0 z-30 isolate -mx-4 bg-page-light px-4 pt-5 pb-2.5 [transform:translateZ(0)] [backface-visibility:hidden] before:pointer-events-none before:absolute before:inset-x-0 before:-top-4 before:h-4 before:bg-page-light transition-colors duration-300 sm:-mx-6 sm:px-6 dark:bg-page-dark dark:before:bg-page-dark"
    >
      <div className="landscape-carousel-box flex items-stretch gap-2 overflow-hidden rounded-2xl border border-border-light bg-surface-light p-2 shadow-md shadow-slate-900/10 dark:border-border-dark dark:bg-surface-dark dark:shadow-none">
        <button
          type="button"
          onClick={() => scrollByOneCard(startDirection)}
          onMouseEnter={() => startHoverScroll(startDirection)}
          onMouseLeave={stopHoverScroll}
          onTouchStart={handleTouchMark}
          aria-label={lang === 'he' ? t.scrollRight : t.scrollLeft}
          className={`landscape-hide-btn ${arrowButtonClasses}`}
        >
          {lang === 'he' ? (
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          ) : (
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          )}
        </button>

        <div
          ref={scrollContainerRef}
          dir={dir}
          role="tablist"
          aria-label={t.selectAriaLabel}
          className="landscape-carousel-list flex flex-1 snap-x snap-mandatory gap-2.5 overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {projects.map((project) => {
            const isSelected = project.slug === activeSlug

            return (
              <button
                key={project.slug}
                ref={(node) => {
                  itemRefs.current[project.slug] = node
                }}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSelectProject(project.slug)}
                className={`landscape-carousel-card group flex w-[256px] shrink-0 snap-start cursor-pointer flex-col gap-2.5 rounded-xl p-2.5 text-start transition-colors duration-200 ${
                  isSelected
                    ? 'border-2 border-sky-600 bg-surface-light-hover text-slate-900 shadow-sm dark:border-sky-400 dark:bg-surface-dark-hover dark:text-slate-200'
                    : 'border border-border-light/85 bg-surface-light-alt text-slate-700 hover:border-slate-500 hover:text-slate-900 dark:border-border-dark dark:bg-surface-dark-alt dark:text-slate-300 dark:hover:border-slate-500 dark:hover:text-slate-100'
                }`}
              >
                {project.thumbnail && (
                  <div className="landscape-carousel-thumb h-24 w-full overflow-hidden rounded-lg border border-sky-200/80 bg-[#09090b] dark:border-sky-800/60">
                    <img
                      src={project.thumbnail}
                      alt={project.title}
                      width={480}
                      height={270}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </div>
                )}

                <div className="px-1 pb-0.5">
                  <span className="landscape-carousel-title line-clamp-2 text-sm font-semibold leading-snug sm:text-[15px]">
                    {project.title}
                  </span>
                </div>
              </button>
            )
          })}
        </div>

        <button
          type="button"
          onClick={() => scrollByOneCard(endDirection)}
          onMouseEnter={() => startHoverScroll(endDirection)}
          onMouseLeave={stopHoverScroll}
          onTouchStart={handleTouchMark}
          aria-label={lang === 'he' ? t.scrollLeft : t.scrollRight}
          className={`landscape-hide-btn ${arrowButtonClasses}`}
        >
          {lang === 'he' ? (
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  )
}
