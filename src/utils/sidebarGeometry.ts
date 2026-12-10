import { NAV_CONFIG } from '../config/navigation'

export type ScrollDir = 'down' | 'up'

export interface CardVisibility {
  visibleRatio: number
  hiddenTopRatio: number
  hiddenBottomRatio: number
  isOverlapping: boolean
}

export interface CardMetrics {
  ratios: number[]
  topOverlappingIdx: number | null
  bottomOverlappingIdx: number | null
}

/**
 * מודד את יחס החשיפה והסתרת הקצוות של כרטיס יחיד ביחס למלבן מיכל הרשימה.
 */
export function measureCardVisibility(cardEl: HTMLElement, containerRect: DOMRect): CardVisibility {
  const cardRect = cardEl.getBoundingClientRect()
  if (cardRect.height <= 0) {
    return {
      visibleRatio: 0,
      hiddenTopRatio: 0,
      hiddenBottomRatio: 0,
      isOverlapping: false,
    }
  }

  const overlap = Math.max(
    0,
    Math.min(cardRect.bottom, containerRect.bottom) - Math.max(cardRect.top, containerRect.top),
  )

  return {
    visibleRatio: Math.min(1, overlap / cardRect.height),
    hiddenTopRatio: Math.max(0, Math.min(1, (containerRect.top - cardRect.top) / cardRect.height)),
    hiddenBottomRatio: Math.max(
      0,
      Math.min(1, (cardRect.bottom - containerRect.bottom) / cardRect.height),
    ),
    isOverlapping: cardRect.bottom > containerRect.top + 1 && cardRect.top < containerRect.bottom - 1,
  }
}

/**
 * מודד את כל הכרטיסים ברשימת הסרגל ומחזיר מפת יחסי חשיפה וגבולות חפיפה.
 */
export function measureSidebarCards(
  container: HTMLElement | null,
  projects: readonly { slug: string }[],
  itemRefs: Record<string, HTMLElement | null>,
): CardMetrics {
  const ratios = projects.map(() => 0)
  if (!container || projects.length === 0) {
    return { ratios, topOverlappingIdx: null, bottomOverlappingIdx: null }
  }

  const containerRect = container.getBoundingClientRect()
  if (containerRect.height <= 0) {
    return { ratios, topOverlappingIdx: null, bottomOverlappingIdx: null }
  }

  let topOverlappingIdx: number | null = null
  let bottomOverlappingIdx: number | null = null

  for (let i = 0; i < projects.length; i += 1) {
    const cardEl = itemRefs[projects[i].slug]
    if (!cardEl) continue

    const visibility = measureCardVisibility(cardEl, containerRect)
    ratios[i] = visibility.visibleRatio

    if (visibility.isOverlapping) {
      if (topOverlappingIdx === null) {
        topOverlappingIdx = i
      }
      bottomOverlappingIdx = i
    }
  }

  return { ratios, topOverlappingIdx, bottomOverlappingIdx }
}

/**
 * מחשב את אינדקס הכרטיס המועמד בקצה הרלוונטי (`down` = קצה עליון, `up` = קצה תחתון)
 * מתוך מדדי חשיפה שכבר נמדדו, בהתאם לחוק ה-7%/93%.
 */
export function findEdgeCandidateIndexFromMetrics(
  metrics: CardMetrics,
  total: number,
  direction: ScrollDir,
  config: Pick<typeof NAV_CONFIG, 'visibilityShowThreshold'> = NAV_CONFIG,
): number {
  if (total === 0) return 0

  if (direction === 'down') {
    if (metrics.topOverlappingIdx === null) return 0
    const idx = metrics.topOverlappingIdx
    return metrics.ratios[idx] >= config.visibilityShowThreshold
      ? idx
      : Math.min(total - 1, idx + 1)
  }

  if (metrics.bottomOverlappingIdx === null) return 0
  const idx = metrics.bottomOverlappingIdx
  return metrics.ratios[idx] >= config.visibilityShowThreshold ? idx : Math.max(0, idx - 1)
}

/**
 * מוצא את אינדקס הכרטיס המועמד בקצה העליון או התחתון לפי חוק ה-7%/93%.
 */
export function findEdgeCandidateIndex(
  cards: readonly (HTMLElement | null)[],
  container: HTMLElement | null,
  direction: ScrollDir,
  config: Pick<typeof NAV_CONFIG, 'visibilityShowThreshold'> = NAV_CONFIG,
): number {
  if (!container || cards.length === 0) return 0
  const containerRect = container.getBoundingClientRect()
  if (containerRect.height <= 0) return 0

  const ratios = cards.map(() => 0)
  let topOverlappingIdx: number | null = null
  let bottomOverlappingIdx: number | null = null

  for (let i = 0; i < cards.length; i += 1) {
    const cardEl = cards[i]
    if (!cardEl) continue
    const visibility = measureCardVisibility(cardEl, containerRect)
    ratios[i] = visibility.visibleRatio
    if (visibility.isOverlapping) {
      if (topOverlappingIdx === null) topOverlappingIdx = i
      bottomOverlappingIdx = i
    }
  }

  return findEdgeCandidateIndexFromMetrics(
    { ratios, topOverlappingIdx, bottomOverlappingIdx },
    cards.length,
    direction,
    config,
  )
}

/**
 * גולל חלקית את החלון הראשי לראש חלונית הפירוט אך ורק אם ראשה מוסתר מעל קו הראייה או מתחת ל-Navbar.
 */
export function scrollDetailPaneIntoViewIfObscured(
  detailEl: HTMLElement | null,
  config: Pick<
    typeof NAV_CONFIG,
    'minSafeTopPx' | 'headerSafeMarginPx' | 'defaultSafeTopPx'
  > = NAV_CONFIG,
): void {
  if (!detailEl) return

  const headerEl = document.querySelector('header')
  const headerBottom = headerEl ? headerEl.getBoundingClientRect().bottom : null
  const safeTop =
    headerBottom !== null
      ? Math.max(config.minSafeTopPx, Math.round(headerBottom) + config.headerSafeMarginPx)
      : config.defaultSafeTopPx
  const rect = detailEl.getBoundingClientRect()

  if (rect.top < safeTop) {
    const targetY = Math.max(0, Math.round(window.scrollY + rect.top - safeTop))
    window.scrollTo({ top: targetY, behavior: 'smooth' })
  }
}
