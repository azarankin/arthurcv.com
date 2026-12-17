import { useImperativeHandle, useRef, type Ref } from 'react'
import { useDesktopSidebarNav } from '../hooks/useDesktopSidebarNav'
import type { ProjectItem } from '../hooks/useProjects'
import { TRANSLATIONS, type Lang } from '../config/translations'
import { SidebarNavCapsule } from './SidebarNavCapsule'
import { SidebarProjectCard } from './SidebarProjectCard'

export interface ProjectSidebarHandle {
  focusSidebar: () => void
  focusActiveCard: () => void
  scrollToTopSmooth: () => void
  containsElement: (el: Element | null) => boolean
}

interface ProjectSidebarProps {
  ref?: Ref<ProjectSidebarHandle>
  lang: Lang
  projects: readonly ProjectItem[]
  activeSlug: string
  isDesktop: boolean
  isModalOpen: boolean
  onSelectProject: (slug: string) => void
  onEnterDetail: () => void
}

/**
 * סרגל ניווט צידי (Master Sidebar) לתצוגת דסקטופ (`lg:` ומעלה).
 * רכיב הרכבה דקלרטיבי הנשען על `useDesktopSidebarNav`, `SidebarNavCapsule` ו-`SidebarProjectCard`.
 */
export function ProjectSidebar({
  ref,
  lang,
  projects,
  activeSlug,
  isDesktop,
  isModalOpen,
  onSelectProject,
  onEnterDetail,
}: ProjectSidebarProps) {
  const t = TRANSLATIONS[lang].projects
  const asideRef = useRef<HTMLElement | null>(null)
  const listRef = useRef<HTMLDivElement | null>(null)
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  useImperativeHandle(
    ref,
    () => ({
      focusSidebar: () => {
        asideRef.current?.focus({ preventScroll: true })
      },
      focusActiveCard: () => {
        asideRef.current?.focus({ preventScroll: true })
      },
      scrollToTopSmooth: () => {
        listRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
      },
      containsElement: (el: Element | null) => {
        if (!el || !asideRef.current) return false
        return asideRef.current === el || asideRef.current.contains(el)
      },
    }),
    [],
  )

  const nav = useDesktopSidebarNav({
    lang,
    projects,
    activeSlug,
    isDesktop,
    isModalOpen,
    asideRef,
    listRef,
    itemRefs,
    onSelectProject,
    onEnterDetail,
  })

  return (
    <aside
      ref={asideRef}
      tabIndex={0}
      onKeyDown={nav.handleSidebarKeyDown}
      aria-label={t.sidebarTitle}
      data-testid="project-sidebar"
      data-window-focused={nav.isWindowFocused ? 'true' : 'false'}
      data-candidate-slug={nav.candidateSlug}
      data-scroll-dir={nav.scrollDir}
      data-step-through={nav.stepThroughActive ? 'true' : 'false'}
      data-active-visible-ratio={nav.activeVisibleRatio.toFixed(2)}
      className="sticky top-0 flex h-full w-full flex-col overflow-hidden rounded-2xl border border-border-light bg-surface-light p-3 shadow-sm shadow-slate-900/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-border-dark dark:bg-surface-dark dark:shadow-none"
    >
      {/* כותרת קומפקטית + קפסולת ניווט תלת-כפתורית [ ▲ | • | ▼ ] */}
      <div className="mb-2.5 flex shrink-0 items-center justify-between gap-2 border-b border-border-light/80 pb-2.5 dark:border-border-dark">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-bold tracking-tight text-slate-900 dark:text-slate-200">
            {t.sidebarTitle}
          </h2>
          <p className="font-tech-btn text-[10px] text-slate-700 dark:text-slate-400">
            {t.sidebarNavHint}
          </p>
        </div>

        <SidebarNavCapsule
          lang={lang}
          testIdPrefix="sidebar"
          isWindowFocused={nav.isWindowFocused}
          onArrowClick={(dir) => nav.handleArrowAction(dir, true)}
          onArrowHoverStart={nav.startHoverScroll}
          onArrowHoverEnd={nav.handleArrowHoverEnd}
          onDotClick={nav.handleDotClick}
          onDotHoverChange={nav.handleDotHoverChange}
        />
      </div>

      {/* רשימת כרטיסי פרויקטים אנכית עם גלילה פנימית מוגנת */}
      <div
        ref={listRef}
        tabIndex={-1}
        onMouseDown={nav.handleListMouseDown}
        onPointerDown={nav.cancelProgrammaticOnManualInput}
        onScroll={nav.handleListScroll}
        data-testid="sidebar-list"
        className="custom-scrollbar relative min-h-0 flex-1 space-y-2.5 overflow-y-auto pe-1"
      >
        {projects.map((project) => {
          const isActive = project.slug === activeSlug
          const isSpacePulsing = nav.spacePulseSlug === project.slug
          const isCandidateHighlighted =
            (!isActive && nav.shouldHighlightCandidate && project.slug === nav.candidateSlug) ||
            isSpacePulsing
          const shouldRenderHint =
            nav.showClickHint && !isActive && project.slug === nav.hintTargetSlug

          return (
            <SidebarProjectCard
              key={project.slug}
              project={project}
              isActive={isActive}
              isCandidate={isCandidateHighlighted}
              isSpacePulsing={isSpacePulsing}
              showClickHint={shouldRenderHint}
              clickHintLabel={t.sidebarClickHint}
              activeBadgeLabel={t.sidebarActiveBadge}
              isWindowFocused={nav.isWindowFocused}
              registerRef={(node) => {
                itemRefs.current[project.slug] = node
              }}
              onSelect={() => nav.activateProject(project.slug, { moveFocusToDetail: true })}
              onPointerHover={(clientX, clientY) =>
                nav.handleCardPointerHover(project.slug, isActive, clientX, clientY)
              }
              onMouseLeave={nav.handleCardMouseLeave}
            />
          )
        })}
      </div>

      {/* קפסולת שליטה תחתונה זהה המיושרת לאותו צד אופקי של הקפסולה העליונה */}
      <div className="mt-2 flex shrink-0 items-center justify-end border-t border-border-light/80 pt-2 dark:border-border-dark">
        <SidebarNavCapsule
          lang={lang}
          testIdPrefix="sidebar-bottom"
          isWindowFocused={nav.isWindowFocused}
          onArrowClick={(dir) => nav.handleArrowAction(dir, true)}
          onArrowHoverStart={nav.startHoverScroll}
          onArrowHoverEnd={nav.handleArrowHoverEnd}
          onDotClick={nav.handleDotClick}
          onDotHoverChange={nav.handleDotHoverChange}
        />
      </div>
    </aside>
  )
}
