import { ChevronDown, ChevronUp } from 'lucide-react'
import { TRANSLATIONS, type Lang } from '../i18n/translations'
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
 * מציגה עמעום עדין (`opacity-50 saturate-50`) כאשר חלון הדפדפן אינו בפוקוס.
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
      className={`inline-flex shrink-0 items-center overflow-hidden rounded-full border border-sky-400/50 bg-sky-50/90 shadow-[0_0_12px_rgba(56,189,248,0.18)] transition-all duration-200 dark:border-emerald-500/45 dark:bg-[#0B1628] dark:shadow-[0_0_14px_rgba(16,185,129,0.18)] ${
        !isWindowFocused ? 'opacity-50 saturate-50' : ''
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
        className="inline-flex h-7 w-7 cursor-pointer items-center justify-center text-sky-700 transition-colors hover:bg-sky-200/70 hover:text-sky-900 dark:text-[#38BDF8] dark:hover:bg-emerald-500/20 dark:hover:text-[#10B981]"
      >
        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      <span className="h-4 w-px bg-sky-300/60 dark:bg-emerald-500/30" aria-hidden="true" />

      <button
        type="button"
        tabIndex={-1}
        onClick={onDotClick}
        onMouseEnter={() => onDotHoverChange(true)}
        onMouseLeave={() => onDotHoverChange(false)}
        aria-label={t.sidebarDotJump}
        title={t.sidebarDotJump}
        data-testid={`${testIdPrefix}-dot-btn`}
        className="inline-flex h-7 w-6 cursor-pointer items-center justify-center text-slate-600 transition-colors hover:bg-sky-100 hover:text-sky-700 dark:text-slate-300 dark:hover:bg-[#152847] dark:hover:text-[#38BDF8]"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      </button>

      <span className="h-4 w-px bg-sky-300/60 dark:bg-emerald-500/30" aria-hidden="true" />

      <button
        type="button"
        tabIndex={-1}
        onClick={() => onArrowClick('next')}
        onMouseEnter={() => onArrowHoverStart('down')}
        onMouseLeave={onArrowHoverEnd}
        aria-label={t.sidebarNextProject}
        title={t.sidebarNextProject}
        data-testid={`${testIdPrefix}-next-btn`}
        className="inline-flex h-7 w-7 cursor-pointer items-center justify-center text-emerald-700 transition-colors hover:bg-emerald-100 hover:text-emerald-900 dark:text-[#10B981] dark:hover:bg-sky-500/20 dark:hover:text-[#38BDF8]"
      >
        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  )
}
