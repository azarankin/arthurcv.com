import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useCallback, useEffect, useRef } from 'react'
import type { ProjectItem } from '../hooks/useProjects'
import { TRANSLATIONS, type Lang } from '../i18n/translations'

type ScrollDirection = 'left' | 'right'

const CARD_STEP_PX = 258
const HOVER_SCROLL_SPEED_PX_PER_SEC = 340

interface ProjectCarouselProps {
  lang: Lang
  projects: readonly ProjectItem[]
  activeSlug: string
  onSelectProject: (slug: string) => void
}

/**
 * Sticky horizontal project carousel with 16:9 SVG thumbnails, full-height arrow handles, and continuous hover scroll.
 */
export function ProjectCarousel({
  lang,
  projects,
  activeSlug,
  onSelectProject,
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

  // Only center the active card horizontally when activeSlug actually changes (never on hover leave).
  useEffect(() => {
    const container = scrollContainerRef.current
    const activeItem = itemRefs.current[activeSlug]
    if (!container || !activeItem) return

    const itemRect = activeItem.getBoundingClientRect()
    const containerRect = container.getBoundingClientRect()
    const delta =
      itemRect.left - containerRect.left - (containerRect.width - itemRect.width) / 2

    if (Math.abs(delta) > 4) {
      container.scrollBy({ left: delta, behavior: 'smooth' })
    }
  }, [activeSlug])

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

    // Disable CSS snap & smooth behavior during rAF hover scrolling so scrollLeft advances cleanly without snapping back.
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

    // Keep snap disabled while the 1-card smooth scroll is in flight so scroll-snap cannot snap back to the starting card.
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
    'inline-flex w-11 shrink-0 cursor-pointer items-center justify-center self-stretch rounded-xl border border-zinc-200/80 bg-zinc-50/75 text-zinc-600 backdrop-blur-sm transition-colors hover:border-zinc-300 hover:bg-zinc-100/90 hover:text-zinc-900 active:scale-[0.98] dark:border-zinc-800/80 dark:bg-zinc-900/65 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-800/90 dark:hover:text-white'

  return (
    <div className="sticky top-0 z-30 -mx-2 bg-zinc-50 px-2 py-2 transition-colors duration-300 dark:bg-[#09090b]">
      <div className="flex items-stretch gap-2 rounded-2xl border border-zinc-200 bg-white p-2 shadow-lg shadow-zinc-200/60 dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-2xl dark:shadow-black/50">
      <button
        type="button"
        onClick={() => scrollByOneCard(startDirection)}
        onMouseEnter={() => startHoverScroll(startDirection)}
        onMouseLeave={stopHoverScroll}
        onTouchStart={handleTouchMark}
        aria-label={lang === 'he' ? t.scrollRight : t.scrollLeft}
        className={arrowButtonClasses}
      >
        {lang === 'he' ? (
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        ) : (
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        )}
      </button>

      <div
        ref={scrollContainerRef}
        role="tablist"
        aria-label={t.selectAriaLabel}
        className="flex flex-1 snap-x snap-mandatory gap-2.5 overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
              className={`group flex w-[248px] shrink-0 snap-start cursor-pointer flex-col gap-2 rounded-xl p-2 text-start transition-all duration-200 ${
                isSelected
                  ? 'border-2 border-zinc-900 bg-zinc-100 text-zinc-900 shadow-sm dark:border-zinc-200 dark:bg-zinc-800/95 dark:text-zinc-100'
                  : 'border border-zinc-200/80 bg-white/80 text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800/70 dark:bg-zinc-900/50 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-200'
              }`}
            >
              {project.thumbnail && (
                <div className="h-24 w-full overflow-hidden rounded-lg border border-zinc-200/80 bg-[#09090b] dark:border-zinc-700/70">
                  <img
                    src={project.thumbnail}
                    alt={project.title}
                    width={480}
                    height={270}
                    className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>
              )}

              <div className="flex items-start gap-2 px-0.5">
                <span
                  className={`shrink-0 pt-0.5 font-mono text-xs ${
                    isSelected
                      ? 'font-semibold text-zinc-900 dark:text-zinc-100'
                      : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  {String(project.order).padStart(2, '0')}
                </span>
                <span className="line-clamp-2 text-xs font-medium leading-snug">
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
        className={arrowButtonClasses}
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
