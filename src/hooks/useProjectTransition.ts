import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import type { ProjectItem } from './useProjects'

export type TransitionPhase =
  | 'idle'
  | 'opening-target'
  | 'collapsing-previous'
  | 'scrolling-target'
  | 'verifying-position'

type TransitionSource = 'click' | 'scroll'
type ScrollDirection = 'down' | 'up'

const NAV_KEYS = new Set([
  'ArrowDown',
  'ArrowUp',
  'PageDown',
  'PageUp',
  'Home',
  'End',
  ' ',
  'Spacebar',
])

/** ספי פתיחה מוקדמת והיסטרזיס בגלילה מטה (50% פתיחה, 35% סגירה) ובגלילה מעלה (50% פתיחה, 65% סגירה). */
const DOWN_PRE_EXPAND_OPEN_PROGRESS = 0.5
const DOWN_PRE_EXPAND_CLOSE_PROGRESS = 0.35
const UP_PRE_EXPAND_OPEN_PROGRESS = 0.5
const UP_PRE_EXPAND_CLOSE_PROGRESS = 0.65

const HEIGHT_FALLBACK_MS = 240
const SCROLL_END_FALLBACK_MS = 1150
const VERIFY_SETTLE_DELAY_MS = 140
const TOP_OF_PAGE_THRESHOLD_PX = 36
const POSITION_DRIFT_TOLERANCE_PX = 6

interface UseProjectTransitionOptions {
  projects: readonly ProjectItem[]
  cardRefs: RefObject<Record<string, HTMLElement | null>>
  stickyCarouselRef: RefObject<HTMLDivElement | null>
  /** כאשר true (למשל בזמן שחלון תצוגת PDF פתוח), משהה לחלוטין את מאזיני ה-Pre-Expand וה-Handoff ברקע. */
  isPaused?: boolean
  initialSlug?: string
  onActiveSlugChange?: (slug: string) => void
}

interface UseProjectTransitionResult {
  activeSlug: string
  preExpandedNextSlug: string | null
  preExpandedPrevSlug: string | null
  closingSlug: string | null
  phase: TransitionPhase
  transitionToProject: (
    targetSlug: string,
    source?: TransitionSource,
    preferPageTop?: boolean,
  ) => void
  selectProjectDirect: (targetSlug: string) => void
}

/**
 * בודק האם לחיצת Pointer התבצעה על פס הגלילה של הדפדפן (כולל פסי גלילה צפים ב-macOS ובמצבי RTL/LTR).
 */
function isPointerOnScrollbar(event: PointerEvent): boolean {
  const classicScrollbarWidth = window.innerWidth - document.documentElement.clientWidth
  const isRtl = document.documentElement.dir === 'rtl'

  if (classicScrollbarWidth > 0) {
    return isRtl
      ? event.clientX <= classicScrollbarWidth
      : event.clientX >= document.documentElement.clientWidth
  }

  return isRtl ? event.clientX <= 18 : event.clientX >= window.innerWidth - 18
}

/**
 * מחשב את התקדמות הקריאה (0 עד 1) בתוך הכרטיס הפעיל ביחס לקו מרכז אזור הצפייה מתחת לקרוסלה הצפה.
 */
function computeReadProgress(activeRect: DOMRect, stickyBottom: number): number {
  const readingAnchor = stickyBottom + Math.max(120, window.innerHeight - stickyBottom) * 0.5
  return (readingAnchor - activeRect.top) / Math.max(1, activeRect.height)
}

/**
 * מנוע ניהול מעברים דו-כיווני שקוף (Symmetric Pre-Expand & Handoff):
 * 1. גלילה מטה — פתיחה מוקדמת של N+1 ב-50% (היסטרזיס 35%) ו-Handoff עם קיזוז גובה סינכרוני ב-useLayoutEffect.
 * 2. גלילה מעלה — פתיחה מוקדמת של N-1 ב-50% העליון (היסטרזיס 65%) עם שימור מיקום יחסי (anchorTop -> scrollBy)
 *    ומעבר פוקוס חלק ל-N-1 כאשר N יוצא מתחת למסך.
 * 3. בחירה ישירה (לחיצה בקרוסלה/פיד או קפיצה לראש העמוד) — מכונת מצבים דטרמיניסטית בת 4 שלבים עם ביטול אימות שני בהתערבות משתמש.
 */
export function useProjectTransition({
  projects,
  cardRefs,
  stickyCarouselRef,
  isPaused = false,
  initialSlug,
  onActiveSlugChange,
}: UseProjectTransitionOptions): UseProjectTransitionResult {
  const [activeSlug, setActiveSlug] = useState<string>(() => {
    if (initialSlug && projects.some((p) => p.slug === initialSlug)) {
      return initialSlug
    }
    return projects[0]?.slug ?? ''
  })
  const [preExpandedNextSlug, setPreExpandedNextSlug] = useState<string | null>(null)
  const [preExpandedPrevSlug, setPreExpandedPrevSlug] = useState<string | null>(null)
  const [closingSlug, setClosingSlug] = useState<string | null>(null)
  const [phase, setPhase] = useState<TransitionPhase>('idle')

  const activeSlugRef = useRef(activeSlug)
  const preExpandedNextRef = useRef<string | null>(preExpandedNextSlug)
  const preExpandedPrevRef = useRef<string | null>(preExpandedPrevSlug)
  const isPausedRef = useRef(isPaused)
  const transitionLockedRef = useRef(false)
  const transitionIdRef = useRef(0)
  const userInteractedRef = useRef(false)
  const cleanupCurrentRunRef = useRef<(() => void) | null>(null)
  const lastScrollYRef = useRef(0)
  const suppressScrollSyncRef = useRef(false)

  /**
   * עוגן שימור מיקום יחסי לשימוש ב-useLayoutEffect (פתיחת N-1 מעל, סגירת N-1 בהיסטרזיס, או כיווץ N ב-Handoff מטה).
   */
  const pendingScrollAnchorRef = useRef<{ slug: string; anchorTop: number } | null>(null)

  useEffect(() => {
    if (activeSlug) {
      onActiveSlugChange?.(activeSlug)
    }
  }, [activeSlug, onActiveSlugChange])

  useEffect(() => {
    isPausedRef.current = isPaused
    if (!isPaused) {
      // בסיום ההשהיה מסנכרן את מיקום הגלילה הנוכחי כדי שלא ייווצר הפרש גלילה שגוי.
      lastScrollYRef.current = window.scrollY
    }
  }, [isPaused])

  useEffect(() => {
    activeSlugRef.current = activeSlug
  }, [activeSlug])

  useEffect(() => {
    preExpandedNextRef.current = preExpandedNextSlug
  }, [preExpandedNextSlug])

  useEffect(() => {
    preExpandedPrevRef.current = preExpandedPrevSlug
  }, [preExpandedPrevSlug])

  /** מחשב את המרווח הנדרש מתחת לקרוסלה/סרגל העליון הצף. */
  const getTopOffset = useCallback((): number => {
    const stickyHeight = stickyCarouselRef.current?.getBoundingClientRect().height
    return stickyHeight ? Math.round(stickyHeight) + 12 : 96
  }, [stickyCarouselRef])

  /** מחשב את קואורדינטת הגלילה המדויקת לראש כרטיס היעד (או ראש הדף כשמגיעים לקצה העליון). */
  const getTargetScrollY = useCallback(
    (el: HTMLElement, preferPageTop: boolean): number => {
      if (preferPageTop) return 0
      const topOffset = getTopOffset()
      return Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY - topOffset))
    },
    [getTopOffset],
  )

  /**
   * ממתין באמצעות ResizeObserver ושני פריימים יציבים ב-rAF עד שגובה הכרטיס הקודם הצטמצם והתייצב סופית.
   */
  const waitForCollapseStability = useCallback(
    (
      el: HTMLElement,
      initialHeight: number,
      onComplete: () => void,
      registerDisposer: (dispose: () => void) => void,
    ) => {
      let finished = false
      let lastHeight = Math.round(el.getBoundingClientRect().height)
      let stableFrames = 0
      let rafId: number | null = null
      let fallbackTimerId: number | null = null

      const finish = () => {
        if (finished) return
        finished = true
        observer?.disconnect()
        if (rafId !== null) window.cancelAnimationFrame(rafId)
        if (fallbackTimerId !== null) window.clearTimeout(fallbackTimerId)
        onComplete()
      }

      const observer =
        typeof ResizeObserver !== 'undefined'
          ? new ResizeObserver(() => {
              const nextHeight = Math.round(el.getBoundingClientRect().height)
              if (nextHeight !== lastHeight) {
                lastHeight = nextHeight
                stableFrames = 0
              }
            })
          : null

      observer?.observe(el)

      const checkFrame = () => {
        if (finished) return
        const currentHeight = Math.round(el.getBoundingClientRect().height)
        const hasShrunk = initialHeight <= 240 || currentHeight < initialHeight - 20

        if (currentHeight === lastHeight && hasShrunk) {
          stableFrames += 1
          if (stableFrames >= 2) {
            finish()
            return
          }
        } else {
          lastHeight = currentHeight
          stableFrames = 0
        }

        rafId = window.requestAnimationFrame(checkFrame)
      }

      rafId = window.requestAnimationFrame(checkFrame)
      fallbackTimerId = window.setTimeout(finish, HEIGHT_FALLBACK_MS)

      registerDisposer(() => {
        finished = true
        observer?.disconnect()
        if (rafId !== null) window.cancelAnimationFrame(rafId)
        if (fallbackTimerId !== null) window.clearTimeout(fallbackTimerId)
      })
    },
    [],
  )

  /**
   * ממתין לסיום הגלילה החלקה באמצעות אירוע scrollend ובדיקת התייצבות פריימים (עם טיימאאוט גיבוי).
   */
  const waitForScrollSettle = useCallback(
    (onSettled: () => void, registerDisposer: (dispose: () => void) => void) => {
      let done = false
      let lastY = window.scrollY
      let idleFrames = 0
      let rafId: number | null = null
      let fallbackTimerId: number | null = null

      const cleanup = () => {
        window.removeEventListener('scrollend', handleScrollEnd)
        if (rafId !== null) window.cancelAnimationFrame(rafId)
        if (fallbackTimerId !== null) window.clearTimeout(fallbackTimerId)
      }

      const finish = () => {
        if (done) return
        done = true
        cleanup()
        onSettled()
      }

      const handleScrollEnd = () => finish()
      window.addEventListener('scrollend', handleScrollEnd, { once: true })

      const trackMotion = () => {
        if (done) return
        const currentY = window.scrollY
        if (Math.abs(currentY - lastY) < 0.5) {
          idleFrames += 1
          if (idleFrames >= 6) {
            finish()
            return
          }
        } else {
          lastY = currentY
          idleFrames = 0
        }
        rafId = window.requestAnimationFrame(trackMotion)
      }

      rafId = window.requestAnimationFrame(trackMotion)
      fallbackTimerId = window.setTimeout(finish, SCROLL_END_FALLBACK_MS)

      registerDisposer(() => {
        done = true
        cleanup()
      })
    },
    [],
  )

  /**
   * שימור מוחלט של המיקום היחסי על המסך (Zero-Flicker Anchor Compensation):
   * רץ סינכרונית מיד לאחר שינוי ה-DOM ולפני ציור הפריים בדפדפן, ומקזז את `delta = newTop - anchorTop`
   * באמצעות `window.scrollBy({ top: delta, behavior: 'instant' })` כך שראש כרטיס העוגן נשאר באותו פיקסל בדיוק.
   */
  useLayoutEffect(() => {
    const anchor = pendingScrollAnchorRef.current
    if (!anchor) return
    pendingScrollAnchorRef.current = null

    const anchorEl = cardRefs.current[anchor.slug]
    if (!anchorEl) return

    const newTop = anchorEl.getBoundingClientRect().top
    const delta = newTop - anchor.anchorTop

    if (Math.abs(delta) > 0.5) {
      suppressScrollSyncRef.current = true
      window.scrollBy({ top: delta, behavior: 'instant' })
      lastScrollYRef.current = window.scrollY
      window.requestAnimationFrame(() => {
        lastScrollYRef.current = window.scrollY
        suppressScrollSyncRef.current = false
      })
    }
  }, [activeSlug, preExpandedPrevSlug, cardRefs])

  /**
   * מכונת מצבים דטרמיניסטית בת 4 שלבים למעבר ישיר (לחיצה בקרוסלה/פיד או קפיצת גלילה לראש הדף).
   */
  const transitionToProject = useCallback(
    (targetSlug: string, source: TransitionSource = 'click', preferPageTop = false) => {
      cleanupCurrentRunRef.current?.()
      cleanupCurrentRunRef.current = null
      pendingScrollAnchorRef.current = null

      const runId = ++transitionIdRef.current
      const prevSlug = activeSlugRef.current
      const disposers: Array<() => void> = []
      let verifyTimerId: number | null = null
      let unlockRafId: number | null = null

      const registerDisposer = (dispose: () => void) => {
        disposers.push(dispose)
      }

      const isStale = () => transitionIdRef.current !== runId

      const disposeAll = () => {
        for (const dispose of disposers) dispose()
        disposers.length = 0
        if (verifyTimerId !== null) {
          window.clearTimeout(verifyTimerId)
          verifyTimerId = null
        }
        if (unlockRafId !== null) {
          window.cancelAnimationFrame(unlockRafId)
          unlockRafId = null
        }
      }

      const completeTransition = () => {
        if (isStale()) return
        disposeAll()
        cleanupCurrentRunRef.current = null
        setClosingSlug(null)
        setPhase('idle')
        unlockRafId = window.requestAnimationFrame(() => {
          if (!isStale()) {
            lastScrollYRef.current = window.scrollY
            transitionLockedRef.current = false
          }
        })
      }

      userInteractedRef.current = false
      const markUserInteracted = () => {
        if (isStale()) return
        userInteractedRef.current = true
        if (verifyTimerId !== null) {
          window.clearTimeout(verifyTimerId)
          verifyTimerId = null
          completeTransition()
        }
      }

      const onWheel = () => markUserInteracted()
      const onTouchStart = () => markUserInteracted()
      const onPointerDown = (event: PointerEvent) => {
        if (isPointerOnScrollbar(event)) markUserInteracted()
      }
      const onKeyDown = (event: KeyboardEvent) => {
        if (NAV_KEYS.has(event.key)) markUserInteracted()
      }

      const attachInteractionListeners = () => {
        window.addEventListener('wheel', onWheel, { passive: true })
        window.addEventListener('touchstart', onTouchStart, { passive: true })
        window.addEventListener('pointerdown', onPointerDown, { passive: true })
        window.addEventListener('keydown', onKeyDown)
        registerDisposer(() => {
          window.removeEventListener('wheel', onWheel)
          window.removeEventListener('touchstart', onTouchStart)
          window.removeEventListener('pointerdown', onPointerDown)
          window.removeEventListener('keydown', onKeyDown)
        })
      }

      if (source === 'click') {
        attachInteractionListeners()
      }

      cleanupCurrentRunRef.current = () => {
        disposeAll()
      }

      // שלב ד': אימות מיקום שני לאחר התייצבות, מתבטל מיידית אם המשתמש התערב בגלילה.
      const runStageDVerification = () => {
        if (isStale()) return
        if (userInteractedRef.current) {
          completeTransition()
          return
        }

        setPhase('verifying-position')
        verifyTimerId = window.setTimeout(() => {
          verifyTimerId = null
          if (isStale()) return

          if (!userInteractedRef.current) {
            const targetEl = cardRefs.current[targetSlug]
            const verifyBehavior: ScrollBehavior = source === 'click' ? 'smooth' : 'instant'
            if (preferPageTop) {
              if (window.scrollY > POSITION_DRIFT_TOLERANCE_PX) {
                window.scrollTo({ top: 0, behavior: verifyBehavior })
              }
            } else if (targetEl) {
              const expectedTop = getTopOffset()
              const currentTop = targetEl.getBoundingClientRect().top
              if (Math.abs(currentTop - expectedTop) > POSITION_DRIFT_TOLERANCE_PX) {
                const correctedY = getTargetScrollY(targetEl, false)
                window.scrollTo({ top: correctedY, behavior: verifyBehavior })
              }
            }
          }

          completeTransition()
        }, VERIFY_SETTLE_DELAY_MS)
      }

      // שלב ג': גלילה חלקה ומדויקת אל ראש הכרטיס היעד (רק לאחר אישור סיום הכיווץ).
      const runStageCScroll = () => {
        if (isStale()) return
        setPhase('scrolling-target')

        if (source === 'scroll') {
          attachInteractionListeners()
        }

        if (userInteractedRef.current) {
          completeTransition()
          return
        }

        const targetEl = cardRefs.current[targetSlug]
        if (!targetEl) {
          completeTransition()
          return
        }

        const targetY = getTargetScrollY(targetEl, preferPageTop)
        if (Math.abs(window.scrollY - targetY) <= 1) {
          runStageDVerification()
          return
        }

        window.scrollTo({ top: targetY, behavior: 'smooth' })
        waitForScrollSettle(runStageDVerification, registerDisposer)
      }

      // שלב א': נעילת מעבר, ניקוי Pre-Expand ופתיחת כרטיס היעד באורך קבוע.
      transitionLockedRef.current = true
      preExpandedNextRef.current = null
      preExpandedPrevRef.current = null
      setPreExpandedNextSlug(null)
      setPreExpandedPrevSlug(null)
      setPhase('opening-target')

      if (prevSlug === targetSlug) {
        const rafId = window.requestAnimationFrame(() => {
          if (!isStale()) runStageCScroll()
        })
        registerDisposer(() => window.cancelAnimationFrame(rafId))
        return
      }

      setClosingSlug(prevSlug)
      setActiveSlug(targetSlug)
      activeSlugRef.current = targetSlug

      // שלב ב': כיווץ הכרטיס הקודם והמתנה לייצוב גובה מלא ב-ResizeObserver + rAF.
      const openRafId = window.requestAnimationFrame(() => {
        if (isStale()) return

        const prevEl = cardRefs.current[prevSlug]
        const prevHeightBeforeCollapse = prevEl
          ? Math.round(prevEl.getBoundingClientRect().height)
          : 0

        setPhase('collapsing-previous')
        setClosingSlug(null)

        if (!prevEl) {
          const fallbackRaf = window.requestAnimationFrame(() => {
            if (!isStale()) runStageCScroll()
          })
          registerDisposer(() => window.cancelAnimationFrame(fallbackRaf))
          return
        }

        waitForCollapseStability(
          prevEl,
          prevHeightBeforeCollapse,
          runStageCScroll,
          registerDisposer,
        )
      })
      registerDisposer(() => window.cancelAnimationFrame(openRafId))
    },
    [cardRefs, getTargetScrollY, getTopOffset, waitForCollapseStability, waitForScrollSettle],
  )

  /**
   * ניהול גלילה דו-כיוונית רציפה (Pre-Expand & Handoff סימטרי למעלה ולמטה):
   * - כלפי מטה: פתיחה מוקדמת של N+1 ב-50% (סגירה מתחת ל-35%), ו-Handoff עם קיזוז עוגן לאחר חציית תחתית N.
   * - כלפי מעלה: פתיחה מוקדמת של N-1 ב-50% העליון (סגירה מעל 65%) עם שימור מיקום יחסי של N, ו-Handoff חלק
   *   אל N-1 וכיווץ N ללא תזוזה כאשר N יוצא מתחת לאזור הצפייה.
   */
  useEffect(() => {
    if (projects.length === 0) return

    lastScrollYRef.current = window.scrollY

    /** מבצע Handoff חלק אל N+1 ומקזז סינכרונית את כיווץ N מעל המסך באמצעות עוגן ב-useLayoutEffect. */
    const performDownwardHandoff = (nextSlug: string, nextEl: HTMLElement) => {
      pendingScrollAnchorRef.current = {
        slug: nextSlug,
        anchorTop: nextEl.getBoundingClientRect().top,
      }
      activeSlugRef.current = nextSlug
      preExpandedNextRef.current = null
      preExpandedPrevRef.current = null
      setActiveSlug(nextSlug)
      setPreExpandedNextSlug(null)
      setPreExpandedPrevSlug(null)
    }

    /** מבצע Handoff חלק אל N-1 (כאשר N כבר מתחת לאזור הצפייה ולכן כיווצו אינו מזיז את המסך). */
    const performUpwardHandoff = (prevSlug: string) => {
      activeSlugRef.current = prevSlug
      preExpandedPrevRef.current = null
      preExpandedNextRef.current = null
      setActiveSlug(prevSlug)
      setPreExpandedPrevSlug(null)
      setPreExpandedNextSlug(null)
    }

    /** פותח מראש את N-1 מעל N ושומר עוגן מדויק של ראש N כך שמיקום המסך יישאר זהה לפיקסל. */
    const openPreExpandedPrev = (prevSlug: string, activeEl: HTMLElement) => {
      pendingScrollAnchorRef.current = {
        slug: activeSlugRef.current,
        anchorTop: activeEl.getBoundingClientRect().top,
      }
      preExpandedPrevRef.current = prevSlug
      setPreExpandedPrevSlug(prevSlug)
    }

    /** סוגר את N-1 בהיסטרזיס (מעל 65%) תוך שמירת עוגן ראש N כדי שהסגירה לא תזיז את המסך. */
    const closePreExpandedPrev = (activeEl: HTMLElement) => {
      pendingScrollAnchorRef.current = {
        slug: activeSlugRef.current,
        anchorTop: activeEl.getBoundingClientRect().top,
      }
      preExpandedPrevRef.current = null
      setPreExpandedPrevSlug(null)
    }

    const evaluateContinuousScroll = (direction: ScrollDirection) => {
      if (isPausedRef.current || transitionLockedRef.current || suppressScrollSyncRef.current) return

      const activeIndex = projects.findIndex((p) => p.slug === activeSlugRef.current)
      if (activeIndex === -1) return

      const activeEl = cardRefs.current[activeSlugRef.current]
      if (!activeEl) return

      const stickyBottom = stickyCarouselRef.current?.getBoundingClientRect().bottom ?? 96
      const activeRect = activeEl.getBoundingClientRect()
      const progress = computeReadProgress(activeRect, stickyBottom)
      const prevProject = projects[activeIndex - 1]
      const nextProject = projects[activeIndex + 1]

      // --- 1. היסטרזיס סגירה דו-כיווני ---
      // אם המשתמש גולל חזרה למעלה מתחת ל-35% — סגור את N+1 שמתחת (מחוץ למסך).
      if (preExpandedNextRef.current && progress < DOWN_PRE_EXPAND_CLOSE_PROGRESS) {
        preExpandedNextRef.current = null
        setPreExpandedNextSlug(null)
      }

      // אם המשתמש גולל חזרה למטה מעבר ל-65% — כווץ את N-1 שמעל עם שימור עוגן אפס-קפיצה.
      if (preExpandedPrevRef.current && progress > UP_PRE_EXPAND_CLOSE_PROGRESS) {
        closePreExpandedPrev(activeEl)
        return
      }

      // --- 2. זרימת גלילה כלפי מטה (Pre-Expand N+1 & Handoff) ---
      if (direction === 'down' && nextProject) {
        const wasNextPreExpanded = preExpandedNextRef.current === nextProject.slug
        const nextEl = cardRefs.current[nextProject.slug]
        const crossedActiveBottom = activeRect.bottom <= stickyBottom + 8

        if (crossedActiveBottom && nextEl) {
          if (wasNextPreExpanded) {
            performDownwardHandoff(nextProject.slug, nextEl)
          } else {
            transitionToProject(nextProject.slug, 'scroll', false)
          }
          return
        }

        if (progress >= DOWN_PRE_EXPAND_OPEN_PROGRESS && !wasNextPreExpanded) {
          preExpandedNextRef.current = nextProject.slug
          setPreExpandedNextSlug(nextProject.slug)
        }
        return
      }

      // --- 3. זרימת גלילה כלפי מעלה (Upward Pre-Expand N-1 עם עוגן & Handoff) ---
      if (direction === 'up' && prevProject) {
        const wasPrevPreExpanded = preExpandedPrevRef.current === prevProject.slug

        // קפיצת גלילה מהירה ישירות לראש הדף לפני ש-N-1 נפתח מראש: פתח ישירות את פרויקט 01.
        if (window.scrollY <= TOP_OF_PAGE_THRESHOLD_PX && !wasPrevPreExpanded && projects[0]) {
          transitionToProject(projects[0].slug, 'scroll', true)
          return
        }

        // Handoff כלפי מעלה: N-1 כבר פתוח מעל ו-N חצה את אזור הצפייה וירד מתחת למסך.
        if (wasPrevPreExpanded && activeRect.top >= window.innerHeight - 16) {
          performUpwardHandoff(prevProject.slug)
          return
        }

        // פתיחה מוקדמת כלפי מעלה: בחשיפת החצי העליון (<= 50%) של N, פתח מראש את N-1 ללא תזוזת פיקסל.
        if (progress <= UP_PRE_EXPAND_OPEN_PROGRESS && !wasPrevPreExpanded) {
          openPreExpandedPrev(prevProject.slug, activeEl)
        }
      }
    }

    const handleScroll = () => {
      const currentY = window.scrollY
      const delta = currentY - lastScrollYRef.current
      lastScrollYRef.current = currentY

      if (isPausedRef.current || transitionLockedRef.current || suppressScrollSyncRef.current) return
      if (Math.abs(delta) < 1) return

      evaluateContinuousScroll(delta > 0 ? 'down' : 'up')
    }

    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [cardRefs, projects, stickyCarouselRef, transitionToProject])

  useEffect(() => {
    return () => {
      cleanupCurrentRunRef.current?.()
      cleanupCurrentRunRef.current = null
    }
  }, [])

  /** בחירה מיידית של פרויקט פעיל ללא גלילת window (לשימוש ב-Split View בדסקטופ). */
  const selectProjectDirect = useCallback((targetSlug: string) => {
    cleanupCurrentRunRef.current?.()
    cleanupCurrentRunRef.current = null
    transitionLockedRef.current = false
    setPreExpandedNextSlug(null)
    setPreExpandedPrevSlug(null)
    preExpandedNextRef.current = null
    preExpandedPrevRef.current = null
    setClosingSlug(null)
    setPhase('idle')
    setActiveSlug(targetSlug)
    activeSlugRef.current = targetSlug
  }, [])

  return {
    activeSlug,
    preExpandedNextSlug,
    preExpandedPrevSlug,
    closingSlug,
    phase,
    transitionToProject,
    selectProjectDirect,
  }
}
