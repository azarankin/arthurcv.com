import { MousePointerClick } from 'lucide-react'
import type { ProjectItem } from '../hooks/useProjects'

export interface SidebarProjectCardProps {
  project: ProjectItem
  isActive: boolean
  isCandidate: boolean
  isSpacePulsing: boolean
  showClickHint: boolean
  clickHintLabel: string
  activeBadgeLabel: string
  isWindowFocused: boolean
  registerRef: (node: HTMLButtonElement | null) => void
  onSelect: () => void
  onPointerHover: (clientX: number, clientY: number) => void
  onMouseLeave: () => void
}

/**
 * כרטיס תצוגה נקי של פרויקט בודד בסרגל הצידי בדסקטופ.
 * מקבל props מפורשים בלבד; כשהחלון אינו בפוקוס הכרטיס נשאר חד ב-100%
 * ורק הדגשת המצב הפעיל עוברת לגוון צפחה רגוע (ללא עמעום הכרטיס או התמונה).
 */
export function SidebarProjectCard({
  project,
  isActive,
  isCandidate,
  isSpacePulsing,
  showClickHint,
  clickHintLabel,
  activeBadgeLabel,
  isWindowFocused,
  registerRef,
  onSelect,
  onPointerHover,
  onMouseLeave,
}: SidebarProjectCardProps) {
  const showCandidateAccent = isCandidate && isWindowFocused
  const showPulseAccent = isSpacePulsing && isWindowFocused

  return (
    <button
      ref={registerRef}
      type="button"
      tabIndex={-1}
      onClick={onSelect}
      onMouseEnter={(event) => onPointerHover(event.clientX, event.clientY)}
      onMouseMove={(event) => onPointerHover(event.clientX, event.clientY)}
      onMouseLeave={onMouseLeave}
      aria-current={isActive ? 'true' : undefined}
      data-testid="sidebar-project-card"
      data-project-slug={project.slug}
      data-active={isActive ? 'true' : 'false'}
      data-candidate={showCandidateAccent ? 'true' : 'false'}
      data-space-pulse={showPulseAccent ? 'true' : 'false'}
      className={`relative flex w-full cursor-pointer flex-col gap-2 rounded-xl border p-2.5 text-start transition-all duration-200 focus:outline-none ${
        showPulseAccent
          ? 'animate-pulse border-emerald-400 bg-sky-100/90 ring-2 ring-emerald-400 shadow-[0_0_24px_rgba(16,185,129,0.4)] dark:border-emerald-400 dark:bg-[#143047] dark:ring-emerald-400'
          : isActive
            ? isWindowFocused
              ? 'border-[#10B981] bg-emerald-50/75 shadow-[0_0_20px_rgba(16,185,129,0.2)] dark:border-[#10B981] dark:bg-[#0D2129] dark:shadow-[0_0_22px_rgba(16,185,129,0.24)]'
              : 'border-slate-300 bg-slate-100/70 dark:border-slate-700 dark:bg-surface-dark-alt'
            : showCandidateAccent
              ? 'border-sky-400 bg-sky-50/90 shadow-[0_0_16px_rgba(56,189,248,0.28)] dark:border-[#38BDF8] dark:bg-[#152847] dark:shadow-[0_0_18px_rgba(56,189,248,0.32)]'
              : 'border-sky-200/80 bg-slate-50/70 dark:border-sky-900/50 dark:bg-surface-dark-alt'
      }`}
    >
      {project.thumbnail && (
        <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-sky-200/70 bg-[#09090b] dark:border-sky-800/60">
          <img
            src={project.thumbnail}
            alt={project.title}
            width={480}
            height={270}
            loading="lazy"
            decoding="async"
            className={`block h-full w-full object-contain transition-transform duration-300 ${
              showCandidateAccent ? 'scale-[1.03]' : ''
            }`}
          />

          {isActive && (
            <span
              data-testid="sidebar-active-badge"
              className={`font-tech-btn absolute top-1.5 end-1.5 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold transition-colors duration-200 ${
                isWindowFocused
                  ? 'border-emerald-400/70 bg-emerald-950/90 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.45)]'
                  : 'border-slate-300 bg-slate-100/95 text-slate-600 dark:border-slate-600 dark:bg-slate-800/95 dark:text-slate-300'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isWindowFocused ? 'animate-pulse bg-[#10B981]' : 'bg-slate-400'
                }`}
                aria-hidden="true"
              />
              {activeBadgeLabel}
            </span>
          )}
        </div>
      )}

      <span className="line-clamp-2 text-[13.5px] font-semibold leading-snug text-slate-900 dark:text-slate-100">
        {project.title}
      </span>

      {project.stack.length > 0 && (
        <div dir="ltr" className="flex flex-wrap gap-1">
          {project.stack.slice(0, 3).map((tech) => (
            <span
              key={tech}
              className="font-tech-btn rounded-md border border-sky-200/80 bg-white px-1.5 py-0.5 text-[10px] font-medium text-sky-800 dark:border-sky-800/60 dark:bg-surface-dark-hover dark:text-sky-300"
            >
              {tech}
            </span>
          ))}
        </div>
      )}

      {/* רמז לחיצה דינמי בזיכרון (נעלם לצמיתות לאחר לחיצה או 4 הופעות) */}
      {showClickHint && (
        <span
          data-testid="sidebar-click-hint"
          className="font-tech-btn pointer-events-none absolute right-2 bottom-2 inline-flex animate-pulse items-center gap-1 rounded-full border border-sky-400/60 bg-slate-950/90 px-2 py-0.5 text-[10px] font-semibold text-sky-300 shadow-md"
        >
          <MousePointerClick className="h-3 w-3 text-[#10B981]" aria-hidden="true" />
          <span>{clickHintLabel}</span>
        </span>
      )}
    </button>
  )
}
