import { ChevronDown, ChevronUp } from 'lucide-react'
import { TRANSLATIONS, type Lang } from '../config/translations'
import type { ScrollDir } from '../utils/sidebarGeometry'

export interface SidebarNavCapsuleProps {
  lang: Lang
  testIdPrefix: string
  isWindowFocused: boolean
  onArrowClick: (direction: 'prev' | 'next') => void
  onArrowHoverStart: (direction: ScrollDir) => void
  onArrowHoverEnd: () => void
  onDotClick: () => void
  onDotHoverChange: (hovered: boolean) => void
}

/**
 * קפסולת ניווט תלת-כפתורית `[ ▲ | • | ▼ ]` (ללא מיקוד Tab עצמאי: `tabIndex={-1}`).
 * מציגה דהייה קלה וקריאה (`opacity-75`) כאשר חלון הדפדפן אינו בפוקוס.
 */
export function SidebarNavCapsule({
  lang,
  testIdPrefix,
  isWindowFocused,
  onArrowClick,
  onArrowHoverStart,
  onArrowHoverEnd,
  onDotClick,
  onDotHoverChange,
}: SidebarNavCapsuleProps) {
  const t = TRANSLATIONS[lang].projects

  return (
    <div
      data-testid={`${testIdPrefix}-capsule`}
      className={`inline-flex shrink-0 items-center overflow-hidden rounded-full border border-border-light bg-surface-light-alt shadow-sm transition-opacity duration-200 dark:border-border-dark dark:bg-surface-dark-alt dark:shadow-none ${
        !isWindowFocused ? 'opacity-75' : ''
      }`}
    >
      <button
        type="button"
        tabIndex={-1}
        onClick={() => onArrowClick('prev')}
        onMouseEnter={() => onArrowHoverStart('up')}
        onMouseLeave={onArrowHoverEnd}
        aria-label={t.sidebarPrevProject}
        title={t.sidebarPrevProject}
        data-testid={`${testIdPrefix}-prev-btn`}
        className="inline-flex h-7 w-7 cursor-pointer items-center justify-center text-sky-700 transition-colors hover:bg-surface-light-hover hover:text-sky-900 dark:text-sky-400 dark:hover:bg-surface-dark-hover dark:hover:text-emerald-400"
      >
        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      <span className="h-4 w-px bg-border-light dark:bg-border-dark" aria-hidden="true" />

      <button
        type="button"
        tabIndex={-1}
        onClick={onDotClick}
        onMouseEnter={() => onDotHoverChange(true)}
        onMouseLeave={() => onDotHoverChange(false)}
        aria-label={t.sidebarDotJump}
        title={t.sidebarDotJump}
        data-testid={`${testIdPrefix}-dot-btn`}
        className="inline-flex h-7 w-6 cursor-pointer items-center justify-center text-slate-700 transition-colors hover:bg-surface-light-hover hover:text-sky-700 dark:text-slate-300 dark:hover:bg-surface-dark-hover dark:hover:text-sky-300"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      </button>

      <span className="h-4 w-px bg-border-light dark:bg-border-dark" aria-hidden="true" />

      <button
        type="button"
        tabIndex={-1}
        onClick={() => onArrowClick('next')}
        onMouseEnter={() => onArrowHoverStart('down')}
        onMouseLeave={onArrowHoverEnd}
        aria-label={t.sidebarNextProject}
        title={t.sidebarNextProject}
        data-testid={`${testIdPrefix}-next-btn`}
        className="inline-flex h-7 w-7 cursor-pointer items-center justify-center text-emerald-700 transition-colors hover:bg-surface-light-hover hover:text-emerald-900 dark:text-emerald-400 dark:hover:bg-surface-dark-hover dark:hover:text-sky-300"
      >
        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  )
}
