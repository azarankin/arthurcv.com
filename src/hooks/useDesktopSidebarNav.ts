import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
  type UIEvent,
} from 'react'
import { NAV_CONFIG } from '../config/navigation'
import type { Lang } from '../i18n/translations'
import {
  findEdgeCandidateIndexFromMetrics,
  measureSidebarCards,
  scrollDetailPaneIntoViewIfObscured,
  type ScrollDir,
} from '../utils/sidebarGeometry'
import type { ProjectItem } from './useProjects'
import { useWindowFocus } from './useWindowFocus'

export interface UseDesktopSidebarNavOptions {
  lang: Lang
  projects: readonly ProjectItem[]
  activeSlug: string
  isDesktop: boolean
  isModalOpen: boolean
  asideRef: RefObject<HTMLElement | null>
  listRef: RefObject<HTMLDivElement | null>
  itemRefs: RefObject<Record<string, HTMLButtonElement | null>>
  detailPaneRef?: RefObject<HTMLDivElement | null>
  onSelectProject: (slug: string) => void
  onEnterDetail: () => void
}

/**
 * מכונת המצבים של הסרגל הצידי בדסקטופ (`lg:` ומעלה):
 * - מעקב כיוון דו-מצבי (`down`/`up`) לפי חוק 7%/93%.
 * - קידום מדורג אחיד `stepCandidate(delta)` ל-Step-Through, גלגלת בקצוות ומקלדת.
 * - נעילת ריחוף `lockPointerHoverDebounced()`, ניקוי טיימרים `clearAllTimers()`,
 *   שחזור פוקוס ללא קפיצת גלילה, מחזור 2 תחנות Tab, מקש `Space` ו-`Hover Intent`.
 */
export function useDesktopSidebarNav({
  lang,
  projects,
  activeSlug,
  isDesktop,
  isModalOpen,
  asideRef,
  listRef,
  itemRefs,
  detailPaneRef,
  onSelectProject,
  onEnterDetail,
}: UseDesktopSidebarNavOptions) {
  const [scrollDir, setScrollDirState] = useState<ScrollDir>('down')
  const scrollDirRef = useRef<ScrollDir>('down')
  const prevScrollTopRef = useRef<number>(0)
  const programmaticScrollRef = useRef<boolean>(false)
  const programmaticTimerRef = useRef<number | null>(null)

  const hoverRafRef = useRef<number | null>(null)
  const lastFrameTimeRef = useRef<number | null>(null)
  const stepAccumulatorRef = useRef<number>(0)
  const hoverCooldownRef = useRef<{ direction: ScrollDir; until: number } | null>(null)
  const hoverIntentTimerRef = useRef<number | null>(null)
  const hoverPendingSlugRef = useRef<string | null>(null)
  const isPointerHoverLockedRef = useRef<boolean>(false)
  const graceDebounceTimerRef = useRef<number | null>(null)
  const lastPointerPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })
  const lastLockedPointerRef = useRef<{ x: number; y: number } | null>(null)
  const wheelDeltaAccRef = useRef<number>(0)
  const wheelLastDirRef = useRef<ScrollDir | null>(null)
  const wheelLastStepTimeRef = useRef<number>(0)
  const spacePulseTimerRef = useRef<number | null>(null)
  const lastHintTickRef = useRef<number>(0)

  const [hintCount, setHintCount] = useState(0)
  const [hasSelectedProject, setHasSelectedProject] = useState(false)
  const [hoverArrowDir, setHoverArrowDir] = useState<ScrollDir | null>(null)
  const [hoverDotActive, setHoverDotActive] = useState(false)
  const [spacePulseSlug, setSpacePulseSlug] = useState<string | null>(null)
  const [stepThroughActive, setStepThroughActive] = useState(false)
  const [activeVisibleRatio, setActiveVisibleRatio] = useState<number>(1)

  const [candidateSlug, setCandidateSlug] = useState<string>(() => projects[0]?.slug ?? '')
  const [prevActiveSlug, setPrevActiveSlug] = useState<string>(activeSlug)
  const candidateSlugRef = useRef<string>(candidateSlug)

  const setScrollDir = useCallback((dir: ScrollDir) => {
    scrollDirRef.current = dir
    setScrollDirState((prev) => (prev === dir ? prev : dir))
  }, [])

  const setCandidate = useCallback((slug: string) => {
    candidateSlugRef.current = slug
    setCandidateSlug(slug)
  }, [])

  // סנכרון מועמד בטוח בעת שינוי activeSlug (ללא setState בתוך useEffect)
  if (prevActiveSlug !== activeSlug) {
    setPrevActiveSlug(activeSlug)
    setStepThroughActive(false)
    setSpacePulseSlug(null)
    const activeIdx = projects.findIndex((p) => p.slug === activeSlug)
    const safeSlug =
      activeIdx === projects.length - 1 && activeIdx > 0
        ? projects[activeIdx - 1].slug
        : activeIdx >= 0
          ? projects[activeIdx].slug
          : ''
    if (safeSlug) {
      setCandidateSlug(safeSlug)
    }
  }

  useEffect(() => {
    candidateSlugRef.current = candidateSlug
  }, [candidateSlug])

  const stopHoverScroll = useCallback(() => {
    if (hoverRafRef.current !== null) {
      window.cancelAnimationFrame(hoverRafRef.current)
      hoverRafRef.current = null
    }
    lastFrameTimeRef.current = null
    stepAccumulatorRef.current = 0
  }, [])

  const clearHoverIntentTimer = useCallback(() => {
    if (hoverIntentTimerRef.current !== null) {
      window.clearTimeout(hoverIntentTimerRef.current)
      hoverIntentTimerRef.current = null
    }
    hoverPendingSlugRef.current = null
  }, [])

  const clearAllTimers = useCallback(() => {
    stopHoverScroll()
    clearHoverIntentTimer()
    if (graceDebounceTimerRef.current !== null) {
      window.clearTimeout(graceDebounceTimerRef.current)
      graceDebounceTimerRef.current = null
    }
    if (programmaticTimerRef.current !== null) {
      window.clearTimeout(programmaticTimerRef.current)
      programmaticTimerRef.current = null
    }
    if (spacePulseTimerRef.current !== null) {
      window.clearTimeout(spacePulseTimerRef.current)
      spacePulseTimerRef.current = null
    }
  }, [clearHoverIntentTimer, stopHoverScroll])

  const handleWindowBlurCleanup = useCallback(() => {
    clearAllTimers()
    setHoverArrowDir(null)
    setHoverDotActive(false)
  }, [clearAllTimers])

  const handleWindowFocusRestore = useCallback(() => {
    isPointerHoverLockedRef.current = false
    if (graceDebounceTimerRef.current !== null) {
      window.clearTimeout(graceDebounceTimerRef.current)
      graceDebounceTimerRef.current = null
    }
    lastLockedPointerRef.current = null
    hoverCooldownRef.current = null
  }, [])

  const isWindowFocused = useWindowFocus({
    enabled: isDesktop,
    onBlurCleanup: handleWindowBlurCleanup,
    onFocusRestore: handleWindowFocusRestore,
  })

  useEffect(() => {
    return () => {
      clearAllTimers()
    }
  }, [clearAllTimers])

  const refreshActiveVisibilityOnly = useCallback(() => {
    const metrics = measureSidebarCards(listRef.current, projects, itemRefs.current)
    const activeIdx = projects.findIndex((p) => p.slug === activeSlug)
    const ratio = activeIdx >= 0 ? (metrics.ratios[activeIdx] ?? 0) : 0
    setActiveVisibleRatio((prev) => (Math.abs(prev - ratio) < 0.005 ? prev : ratio))
    return { metrics, activeIdx, activeRatio: ratio }
  }, [activeSlug, itemRefs, listRef, projects])

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      refreshActiveVisibilityOnly()
    })
    const listEl = listRef.current
    if (!listEl || typeof ResizeObserver === 'undefined') {
      return () => window.cancelAnimationFrame(rafId)
    }
    const observer = new ResizeObserver(() => {
      refreshActiveVisibilityOnly()
    })
    observer.observe(listEl)
    return () => {
      window.cancelAnimationFrame(rafId)
      observer.disconnect()
    }
  }, [listRef, refreshActiveVisibilityOnly])

  const restoreSidebarFocus = useCallback(() => {
    if (!isDesktop || isModalOpen) return
    const asideEl = asideRef.current
    if (!asideEl || document.activeElement === asideEl) return
    asideEl.focus({ preventScroll: true })
  }, [asideRef, isDesktop, isModalOpen])

  const lockPointerHoverDebounced = useCallback(
    (clientX?: number, clientY?: number) => {
      isPointerHoverLockedRef.current = true
      clearHoverIntentTimer()

      if (typeof clientX === 'number' && typeof clientY === 'number') {
        lastPointerPosRef.current = { x: clientX, y: clientY }
      }
      lastLockedPointerRef.current = { ...lastPointerPosRef.current }

      if (graceDebounceTimerRef.current !== null) {
        window.clearTimeout(graceDebounceTimerRef.current)
      }
      graceDebounceTimerRef.current = window.setTimeout(() => {
        isPointerHoverLockedRef.current = false
        graceDebounceTimerRef.current = null
      }, NAV_CONFIG.navHoverGraceMs)
    },
    [clearHoverIntentTimer],
  )

  const bumpHintCount = useCallback(() => {
    if (hasSelectedProject) return
    const now = Date.now()
    if (now - lastHintTickRef.current < NAV_CONFIG.hintThrottleMs) return
    lastHintTickRef.current = now
    setHintCount((prev) => (prev < NAV_CONFIG.maxClickHints ? prev + 1 : prev))
  }, [hasSelectedProject])

  const markProgrammaticScroll = useCallback(
    (durationMs = NAV_CONFIG.programmaticScrollLockMs) => {
      programmaticScrollRef.current = true
      if (programmaticTimerRef.current !== null) {
        window.clearTimeout(programmaticTimerRef.current)
      }
      programmaticTimerRef.current = window.setTimeout(() => {
        programmaticScrollRef.current = false
        programmaticTimerRef.current = null
        if (listRef.current) {
          prevScrollTopRef.current = listRef.current.scrollTop
        }
      }, durationMs)
    },
    [listRef],
  )

  const ensureCardVisibleInList = useCallback(
    (slug: string) => {
      const listEl = listRef.current
      const cardEl = itemRefs.current[slug]
      if (!listEl || !cardEl) return

      const cardTop = cardEl.offsetTop
      const cardBottom = cardTop + cardEl.offsetHeight
      const viewTop = listEl.scrollTop
      const viewBottom = viewTop + listEl.clientHeight

      if (cardTop < viewTop) {
        markProgrammaticScroll()
        listEl.scrollTo({ top: Math.max(0, cardTop - 8), behavior: 'smooth' })
      } else if (cardBottom > viewBottom) {
        markProgrammaticScroll()
        listEl.scrollTo({
          top: Math.max(0, cardBottom - listEl.clientHeight + 8),
          behavior: 'smooth',
        })
      }
    },
    [itemRefs, listRef, markProgrammaticScroll],
  )

  const scrollCardToTopWithPeek = useCallback(
    (slug: string) => {
      const listEl = listRef.current
      const cardEl = itemRefs.current[slug]
      if (!listEl || !cardEl) return

      markProgrammaticScroll()
      const idx = projects.findIndex((p) => p.slug === slug)
      const prevCardEl = idx > 0 ? itemRefs.current[projects[idx - 1].slug] : null

      if (prevCardEl) {
        const peekPx = Math.round(prevCardEl.offsetHeight * NAV_CONFIG.visibilityHideThreshold)
        const targetScrollTop = Math.max(0, prevCardEl.offsetTop + prevCardEl.offsetHeight - peekPx)
        listEl.scrollTo({ top: targetScrollTop, behavior: 'smooth' })
      } else {
        listEl.scrollTo({ top: 0, behavior: 'smooth' })
      }
    },
    [itemRefs, listRef, markProgrammaticScroll, projects],
  )

  /**
   * פונקציה מרכזית אחת לקידום מדורג של `candidateSlug` (`+1` למטה / `-1` למעלה),
   * משותפת ל-Step-Through של החיצים, לגלגלת בקצוות ולמקשי `ArrowUp`/`ArrowDown`.
   */
  const stepCandidate = useCallback(
    (
      delta: 1 | -1,
      options: { scrollIntoView?: boolean; activateStepThrough?: boolean; minIndex?: number } = {},
    ): string | null => {
      if (projects.length === 0) return null
      const curIdx = projects.findIndex((p) => p.slug === candidateSlugRef.current)
      const safeIdx = curIdx === -1 ? 0 : curIdx
      const minIdx = options.minIndex ?? 0
      const nextIdx = Math.max(minIdx, Math.min(projects.length - 1, safeIdx + delta))
      const nextSlug = projects[nextIdx]?.slug ?? null
      if (!nextSlug) return null

      if (options.activateStepThrough) {
        setStepThroughActive(true)
      }
      if (nextSlug !== candidateSlugRef.current) {
        setCandidate(nextSlug)
      }
      if (options.scrollIntoView) {
        ensureCardVisibleInList(nextSlug)
      }
      return nextSlug
    },
    [ensureCardVisibleInList, projects, setCandidate],
  )

  const updateDirectionalCandidate = useCallback(
    (direction: ScrollDir) => {
      const listEl = listRef.current
      if (!listEl || projects.length === 0) return

      const { metrics, activeIdx, activeRatio } = refreshActiveVisibilityOnly()
      const rawCurIdx = projects.findIndex((p) => p.slug === candidateSlugRef.current)
      const curIdx = rawCurIdx >= 0 ? rawCurIdx : Math.max(0, activeIdx)
      const curRatio = metrics.ratios[curIdx] ?? 0

      if (direction === 'down') {
        const topIdx = findEdgeCandidateIndexFromMetrics(metrics, projects.length, 'down')
        let nextIdx = curIdx

        if (curIdx > topIdx) {
          if (curRatio <= NAV_CONFIG.visibilityHideThreshold) {
            nextIdx = topIdx
          } else if (
            curIdx + 1 < projects.length &&
            metrics.ratios[curIdx + 1] >= NAV_CONFIG.visibilityShowThreshold
          ) {
            nextIdx = curIdx + 1
          }
        } else {
          nextIdx = Math.max(curIdx, topIdx)
        }

        const nextSlug = projects[nextIdx]?.slug
        if (nextSlug && nextSlug !== candidateSlugRef.current) {
          setCandidate(nextSlug)
        }
        return
      }

      const bottomIdx = findEdgeCandidateIndexFromMetrics(metrics, projects.length, 'up')
      let nextIdx = curIdx

      if (curRatio <= NAV_CONFIG.visibilityHideThreshold) {
        nextIdx =
          bottomIdx === activeIdx && activeIdx === projects.length - 1 && activeIdx > 0
            ? activeIdx - 1
            : bottomIdx
      } else if (
        activeIdx >= 0 &&
        activeRatio > NAV_CONFIG.visibilityHideThreshold &&
        bottomIdx === activeIdx &&
        curIdx < activeIdx
      ) {
        nextIdx = curIdx
      } else if (curIdx < bottomIdx) {
        if (curIdx - 1 >= 0 && metrics.ratios[curIdx - 1] >= NAV_CONFIG.visibilityShowThreshold) {
          nextIdx = curIdx - 1
        }
      } else {
        nextIdx = Math.min(curIdx, bottomIdx)
      }

      const nextSlug = projects[nextIdx]?.slug
      if (nextSlug && nextSlug !== candidateSlugRef.current) {
        setCandidate(nextSlug)
      }
    },
    [listRef, projects, refreshActiveVisibilityOnly, setCandidate],
  )

  const activateProject = useCallback(
    (slug: string, options: { alignPeek?: boolean; moveFocusToDetail?: boolean } = {}) => {
      setHasSelectedProject(true)
      setStepThroughActive(false)
      setSpacePulseSlug(null)
      onSelectProject(slug)
      if (options.alignPeek) {
        scrollCardToTopWithPeek(slug)
      } else {
        ensureCardVisibleInList(slug)
      }
      if (options.moveFocusToDetail) {
        window.requestAnimationFrame(() => onEnterDetail())
      }
    },
    [ensureCardVisibleInList, onEnterDetail, onSelectProject, scrollCardToTopWithPeek],
  )

  const handleArrowAction = useCallback(
    (direction: 'prev' | 'next', engageCooldown: boolean) => {
      const dir: ScrollDir = direction === 'prev' ? 'up' : 'down'
      setScrollDir(dir)
      stopHoverScroll()
      lockPointerHoverDebounced()
      if (engageCooldown) {
        hoverCooldownRef.current = {
          direction: dir,
          until: Date.now() + NAV_CONFIG.buttonClickCooldownMs,
        }
      }

      const { activeIdx, activeRatio } = refreshActiveVisibilityOnly()
      if (
        (activeRatio <= NAV_CONFIG.visibilityHideThreshold || stepThroughActive) &&
        candidateSlugRef.current &&
        candidateSlugRef.current !== activeSlug
      ) {
        activateProject(candidateSlugRef.current, { alignPeek: true })
        return
      }

      if (activeIdx === -1) return
      const targetIdx =
        direction === 'prev'
          ? Math.max(0, activeIdx - 1)
          : Math.min(projects.length - 1, activeIdx + 1)
      const target = projects[targetIdx]
      if (!target || target.slug === activeSlug) return

      activateProject(target.slug, { alignPeek: true })
    },
    [
      activateProject,
      activeSlug,
      lockPointerHoverDebounced,
      projects,
      refreshActiveVisibilityOnly,
      setScrollDir,
      stepThroughActive,
      stopHoverScroll,
    ],
  )

  const startHoverScroll = useCallback(
    (direction: ScrollDir) => {
      restoreSidebarFocus()
      setScrollDir(direction)
      setHoverArrowDir(direction)

      const cooldown = hoverCooldownRef.current
      if (cooldown && cooldown.direction === direction && Date.now() < cooldown.until) {
        return
      }

      const listEl = listRef.current
      if (!listEl) return
      stopHoverScroll()
      stepAccumulatorRef.current = 0

      const { activeIdx, activeRatio } = refreshActiveVisibilityOnly()
      if (
        activeRatio > NAV_CONFIG.visibilityHideThreshold &&
        activeIdx >= 0 &&
        candidateSlugRef.current === activeSlug
      ) {
        const adjacentIdx =
          direction === 'up'
            ? Math.max(0, activeIdx - 1)
            : Math.min(projects.length - 1, activeIdx + 1)
        setCandidate(projects[adjacentIdx].slug)
      }

      const tick = (timestamp: number) => {
        const el = listRef.current
        if (!el) {
          stopHoverScroll()
          return
        }
        if (lastFrameTimeRef.current === null) {
          lastFrameTimeRef.current = timestamp
        }
        const dtSec = Math.min((timestamp - lastFrameTimeRef.current) / 1000, 0.05)
        const dtMs = dtSec * 1000
        lastFrameTimeRef.current = timestamp

        if (direction === 'down') {
          const canScrollDown = el.scrollTop + el.clientHeight < el.scrollHeight - 1
          if (canScrollDown) {
            setStepThroughActive(false)
            programmaticScrollRef.current = true
            el.scrollTop += NAV_CONFIG.hoverScrollSpeedPxPerSec * dtSec
            prevScrollTopRef.current = el.scrollTop
            programmaticScrollRef.current = false
            updateDirectionalCandidate('down')
          } else {
            setStepThroughActive(true)
            stepAccumulatorRef.current += dtMs
            if (stepAccumulatorRef.current >= NAV_CONFIG.stepThroughMs) {
              stepAccumulatorRef.current -= NAV_CONFIG.stepThroughMs
              const prevSlug = candidateSlugRef.current
              const nextSlug = stepCandidate(1, { activateStepThrough: true })
              if (nextSlug && nextSlug !== prevSlug) {
                lockPointerHoverDebounced()
              }
            }
          }
        } else {
          const canScrollUp = el.scrollTop > 1
          const metrics = measureSidebarCards(el, projects, itemRefs.current)
          const bottomIdx = findEdgeCandidateIndexFromMetrics(metrics, projects.length, 'up')
          const curIdx = projects.findIndex((p) => p.slug === candidateSlugRef.current)
          const atVeryBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 2

          if (atVeryBottom && curIdx > bottomIdx && canScrollUp) {
            setStepThroughActive(true)
            stepAccumulatorRef.current += dtMs
            if (stepAccumulatorRef.current >= NAV_CONFIG.stepThroughMs) {
              stepAccumulatorRef.current -= NAV_CONFIG.stepThroughMs
              lockPointerHoverDebounced()
              const nextSlug = stepCandidate(-1, { minIndex: bottomIdx })
              const nextIdx = nextSlug ? projects.findIndex((p) => p.slug === nextSlug) : bottomIdx
              if (nextIdx <= bottomIdx) {
                setStepThroughActive(false)
              }
            }
          } else if (canScrollUp) {
            setStepThroughActive(false)
            programmaticScrollRef.current = true
            el.scrollTop -= NAV_CONFIG.hoverScrollSpeedPxPerSec * dtSec
            prevScrollTopRef.current = el.scrollTop
            programmaticScrollRef.current = false
            updateDirectionalCandidate('up')
          } else {
            setStepThroughActive(true)
            stepAccumulatorRef.current += dtMs
            if (stepAccumulatorRef.current >= NAV_CONFIG.stepThroughMs) {
              stepAccumulatorRef.current -= NAV_CONFIG.stepThroughMs
              const prevSlug = candidateSlugRef.current
              const nextSlug = stepCandidate(-1, { activateStepThrough: true })
              if (nextSlug && nextSlug !== prevSlug) {
                lockPointerHoverDebounced()
              }
            }
          }
        }

        hoverRafRef.current = window.requestAnimationFrame(tick)
      }

      hoverRafRef.current = window.requestAnimationFrame(tick)
    },
    [
      activeSlug,
      itemRefs,
      listRef,
      lockPointerHoverDebounced,
      projects,
      refreshActiveVisibilityOnly,
      restoreSidebarFocus,
      setCandidate,
      setScrollDir,
      stepCandidate,
      stopHoverScroll,
      updateDirectionalCandidate,
    ],
  )

  const handleArrowHoverEnd = useCallback(() => {
    setHoverArrowDir(null)
    hoverCooldownRef.current = null
    stopHoverScroll()
  }, [stopHoverScroll])

  const handleDotHoverChange = useCallback(
    (hovered: boolean) => {
      if (hovered) {
        restoreSidebarFocus()
        stopHoverScroll()
      }
      setHoverDotActive(hovered)
    },
    [restoreSidebarFocus, stopHoverScroll],
  )

  const handleDotClick = useCallback(() => {
    const targetSlug = candidateSlugRef.current || activeSlug
    if (targetSlug) {
      activateProject(targetSlug, { alignPeek: true, moveFocusToDetail: true })
    }
  }, [activateProject, activeSlug])

  const handleSidebarKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        event.preventDefault()
        lockPointerHoverDebounced()
        setScrollDir(event.key === 'ArrowUp' ? 'up' : 'down')
        stepCandidate(event.key === 'ArrowUp' ? -1 : 1, { scrollIntoView: true })
        return
      }

      if (event.key === ' ') {
        event.preventDefault()
        const revealSlug = candidateSlugRef.current || activeSlug
        if (revealSlug) {
          ensureCardVisibleInList(revealSlug)
          setSpacePulseSlug(revealSlug)
          if (spacePulseTimerRef.current !== null) {
            window.clearTimeout(spacePulseTimerRef.current)
          }
          spacePulseTimerRef.current = window.setTimeout(() => {
            setSpacePulseSlug(null)
            spacePulseTimerRef.current = null
          }, NAV_CONFIG.spacePulseMs)
        }
        return
      }

      const enterDetailKey = lang === 'he' ? 'ArrowLeft' : 'ArrowRight'
      if (event.key === 'Enter' || event.key === enterDetailKey) {
        event.preventDefault()
        const targetSlug = candidateSlugRef.current || activeSlug
        activateProject(targetSlug, { moveFocusToDetail: true })
      }
    },
    [
      activateProject,
      activeSlug,
      ensureCardVisibleInList,
      lang,
      lockPointerHoverDebounced,
      setScrollDir,
      stepCandidate,
    ],
  )

  const cancelProgrammaticOnManualInput = useCallback(() => {
    if (programmaticTimerRef.current !== null) {
      window.clearTimeout(programmaticTimerRef.current)
      programmaticTimerRef.current = null
    }
    programmaticScrollRef.current = false
    setStepThroughActive(false)
  }, [])

  // מאזין wheel לא-פסיבי (passive: false) עבור השהיית חסד ל-hover וקידום מדורג בקצוות
  useEffect(() => {
    const listEl = listRef.current
    if (!listEl) return

    const handleWheel = (event: WheelEvent) => {
      restoreSidebarFocus()
      lockPointerHoverDebounced(event.clientX, event.clientY)
      if (programmaticTimerRef.current !== null) {
        window.clearTimeout(programmaticTimerRef.current)
        programmaticTimerRef.current = null
      }
      programmaticScrollRef.current = false

      if (Math.abs(event.deltaY) < 0.5) return

      const wheelDir: ScrollDir = event.deltaY > 0 ? 'down' : 'up'
      if (wheelLastDirRef.current !== null && wheelLastDirRef.current !== wheelDir) {
        wheelDeltaAccRef.current = 0
      }
      wheelLastDirRef.current = wheelDir

      const curIdx = projects.findIndex((p) => p.slug === candidateSlugRef.current)
      const safeIdx = curIdx === -1 ? 0 : curIdx

      if (wheelDir === 'down') {
        const atBottom = listEl.scrollTop + listEl.clientHeight >= listEl.scrollHeight - 1
        if (atBottom && safeIdx < projects.length - 1) {
          event.preventDefault()
          wheelDeltaAccRef.current += event.deltaY
          const now = performance.now()
          if (
            wheelDeltaAccRef.current >= NAV_CONFIG.wheelStepDelta &&
            now - wheelLastStepTimeRef.current >= NAV_CONFIG.wheelStepCooldownMs
          ) {
            wheelDeltaAccRef.current = 0
            wheelLastStepTimeRef.current = now
            setScrollDir('down')
            stepCandidate(1, { activateStepThrough: true })
          }
          return
        }
      } else {
        const atTop = listEl.scrollTop <= 1
        if (atTop && safeIdx > 0) {
          event.preventDefault()
          wheelDeltaAccRef.current += Math.abs(event.deltaY)
          const now = performance.now()
          if (
            wheelDeltaAccRef.current >= NAV_CONFIG.wheelStepDelta &&
            now - wheelLastStepTimeRef.current >= NAV_CONFIG.wheelStepCooldownMs
          ) {
            wheelDeltaAccRef.current = 0
            wheelLastStepTimeRef.current = now
            setScrollDir('up')
            stepCandidate(-1, { activateStepThrough: true })
          }
          return
        }
      }

      setStepThroughActive(false)
    }

    listEl.addEventListener('wheel', handleWheel, { passive: false })
    return () => listEl.removeEventListener('wheel', handleWheel)
  }, [listRef, lockPointerHoverDebounced, projects, restoreSidebarFocus, setScrollDir, stepCandidate])

  // מחזור 2 תחנות Tab בלבד בדסקטופ (בין asideRef ל-detailPaneRef) כשחלון ה-Modal סגור
  useEffect(() => {
    if (!isDesktop || isModalOpen || !detailPaneRef) return

    const handleGlobalTab = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Tab') return
      event.preventDefault()

      const activeEl = document.activeElement
      const asideEl = asideRef.current
      const isInSidebar = Boolean(asideEl && activeEl && (asideEl === activeEl || asideEl.contains(activeEl)))

      if (isInSidebar) {
        detailPaneRef.current?.focus({ preventScroll: true })
        scrollDetailPaneIntoViewIfObscured(detailPaneRef.current)
      } else {
        asideEl?.focus({ preventScroll: true })
      }
    }

    window.addEventListener('keydown', handleGlobalTab)
    return () => window.removeEventListener('keydown', handleGlobalTab)
  }, [asideRef, detailPaneRef, isDesktop, isModalOpen])

  const handleListScroll = useCallback(
    (event: UIEvent<HTMLDivElement>) => {
      const el = event.currentTarget
      const currentScrollTop = el.scrollTop

      if (programmaticScrollRef.current) {
        prevScrollTopRef.current = currentScrollTop
        refreshActiveVisibilityOnly()
        return
      }

      const delta = currentScrollTop - prevScrollTopRef.current
      prevScrollTopRef.current = currentScrollTop
      if (Math.abs(delta) > 0.5) {
        lockPointerHoverDebounced()
        const dir: ScrollDir = delta > 0 ? 'down' : 'up'
        setScrollDir(dir)
        updateDirectionalCandidate(dir)
      } else {
        refreshActiveVisibilityOnly()
      }
      bumpHintCount()
    },
    [
      bumpHintCount,
      lockPointerHoverDebounced,
      refreshActiveVisibilityOnly,
      setScrollDir,
      updateDirectionalCandidate,
    ],
  )

  const handleListMouseDown = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (event.button === 1) {
        lockPointerHoverDebounced(event.clientX, event.clientY)
      }
    },
    [lockPointerHoverDebounced],
  )

  const handleCardPointerHover = useCallback(
    (slug: string, isActive: boolean, clientX: number, clientY: number) => {
      lastPointerPosRef.current = { x: clientX, y: clientY }
      if (isPointerHoverLockedRef.current) {
        return
      }

      if (lastLockedPointerRef.current !== null) {
        const movedDist = Math.hypot(
          clientX - lastLockedPointerRef.current.x,
          clientY - lastLockedPointerRef.current.y,
        )
        if (movedDist < NAV_CONFIG.pointerMoveThresholdPx) {
          return
        }
        lastLockedPointerRef.current = null
      }

      if (candidateSlugRef.current === slug || hoverPendingSlugRef.current === slug) {
        return
      }

      clearHoverIntentTimer()
      hoverPendingSlugRef.current = slug
      hoverIntentTimerRef.current = window.setTimeout(() => {
        hoverIntentTimerRef.current = null
        hoverPendingSlugRef.current = null
        setCandidate(slug)
        if (!isActive) bumpHintCount()
      }, NAV_CONFIG.hoverIntentMs)
    },
    [bumpHintCount, clearHoverIntentTimer, setCandidate],
  )

  const handleCardMouseLeave = useCallback(() => {
    clearHoverIntentTimer()
  }, [clearHoverIntentTimer])

  const activeIndex = projects.findIndex((p) => p.slug === activeSlug)
  const nextInactiveSlug =
    projects[activeIndex + 1]?.slug ?? projects.find((p) => p.slug !== activeSlug)?.slug ?? null
  const hintTargetSlug = candidateSlug !== activeSlug ? candidateSlug : nextInactiveSlug
  const showClickHint = !hasSelectedProject && hintCount < NAV_CONFIG.maxClickHints

  const shouldHighlightCandidate =
    stepThroughActive ||
    candidateSlug !== activeSlug ||
    activeVisibleRatio <= NAV_CONFIG.visibilityHideThreshold ||
    hoverDotActive ||
    hoverArrowDir !== null

  return {
    isWindowFocused,
    scrollDir,
    candidateSlug,
    stepThroughActive,
    activeVisibleRatio,
    spacePulseSlug,
    hintTargetSlug,
    showClickHint,
    shouldHighlightCandidate,
    activateProject,
    handleArrowAction,
    startHoverScroll,
    handleArrowHoverEnd,
    handleDotHoverChange,
    handleDotClick,
    handleSidebarKeyDown,
    cancelProgrammaticOnManualInput,
    handleListScroll,
    handleListMouseDown,
    handleCardPointerHover,
    handleCardMouseLeave,
  }
}
