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
      className={`group relative flex w-full cursor-pointer flex-col gap-2 rounded-xl border p-2.5 text-start transition-all duration-150 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
        showPulseAccent
          ? 'animate-pulse border-emerald-500 bg-surface-light-hover ring-2 ring-emerald-500 shadow-md dark:border-emerald-400 dark:bg-surface-dark-hover dark:ring-emerald-400'
          : isActive
            ? isWindowFocused
              ? 'border-emerald-600 bg-emerald-100/60 shadow-sm dark:border-emerald-400/75 dark:bg-surface-dark-alt dark:shadow-[0_0_18px_rgba(16,185,129,0.16)]'
              : 'border-border-light bg-surface-light-alt dark:border-border-dark dark:bg-surface-dark-alt'
            : showCandidateAccent
              ? 'border-[#38bdf8] bg-[#d2ecfc] shadow-sm hover:border-[#0ea5e9] hover:bg-[#cbe7fa] dark:border-[#38bdf8] dark:bg-[#23394b] dark:shadow-[0_0_14px_rgba(56,189,248,0.18)] dark:hover:border-[#38bdf8] dark:hover:bg-[#23394b]'
              : 'border-border-light/85 bg-surface-light-alt hover:border-[#0ea5e9] hover:bg-[#cbe7fa] dark:border-border-dark dark:bg-surface-dark-alt dark:hover:border-[#38bdf8] dark:hover:bg-[#23394b]'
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
                  : 'border-border-light bg-surface-light text-slate-700 dark:border-slate-600 dark:bg-surface-dark-hover dark:text-slate-300'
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

      <span className="line-clamp-2 text-[13.5px] font-semibold leading-snug text-slate-900 dark:text-slate-200">
        {project.title}
      </span>

      {project.stack.length > 0 && (
        <div dir="ltr" className="flex flex-wrap gap-1">
          {project.stack.slice(0, 3).map((tech) => (
            <span
              key={tech}
              className={`font-tech-btn rounded-md border border-border-light/80 bg-surface-light px-1.5 py-0.5 text-[10px] font-medium text-slate-800 transition-colors duration-150 ease-out dark:border-slate-600 dark:bg-surface-dark-hover dark:text-sky-200 ${
                !isActive
                  ? 'group-hover:border-sky-300 group-hover:bg-[#e0f2fe] group-hover:text-slate-900 dark:group-hover:border-sky-500/50 dark:group-hover:bg-[#2b455b] dark:group-hover:text-sky-100'
                  : ''
              }`}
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
