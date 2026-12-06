import { AnimatePresence, motion, useInView } from 'framer-motion'
import { ArrowDown, ArrowUp, ArrowUpRight, ChevronDown, Cpu, FileText, FolderGit2 } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useProjects, type ProjectItem } from '../hooks/useProjects'
import { TRANSLATIONS, type Lang } from '../i18n/translations'
import { ProjectDrawer } from './ProjectDrawer'

interface ProjectFeedCardProps {
  lang: Lang
  project: ProjectItem
  isFocused: boolean
  manualTargetSlug: string | null
  nextProjectSlug: string | null
  onVisibilityChange: (slug: string, visible: boolean) => void
  onFocusClick: (slug: string) => void
  onNextClick: (nextSlug: string) => void
  onBackToTopClick: () => void
  onOpenDrawer: (project: ProjectItem) => void
  registerRef: (slug: string, node: HTMLElement | null) => void
}

function ProjectFeedCard({
  lang,
  project,
  isFocused,
  manualTargetSlug,
  nextProjectSlug,
  onVisibilityChange,
  onFocusClick,
  onNextClick,
  onBackToTopClick,
  onOpenDrawer,
  registerRef,
}: ProjectFeedCardProps) {
  const cardRef = useRef<HTMLElement | null>(null)
  const isInView = useInView(cardRef, { margin: '-25% 0px -25% 0px' })
  const t = TRANSLATIONS[lang].projects

  useEffect(() => {
    onVisibilityChange(project.slug, isInView)
  }, [isInView, onVisibilityChange, project.slug])

  const isActive = manualTargetSlug ? project.slug === manualTargetSlug : isFocused

  return (
    <article
      ref={(node) => {
        cardRef.current = node
        registerRef(project.slug, node)
      }}
      id={`project-${project.slug}`}
      aria-label={project.title}
      className={`scroll-mt-32 rounded-2xl transition-all duration-300 ${
        isActive
          ? 'border-2 border-zinc-900 bg-white shadow-xl shadow-zinc-200/70 dark:border-zinc-200 dark:bg-zinc-900/95 dark:shadow-2xl dark:shadow-black/60'
          : 'border border-zinc-200/90 bg-white/75 opacity-80 hover:border-zinc-300 hover:opacity-100 dark:border-zinc-800/60 dark:bg-zinc-900/30 dark:opacity-75 dark:hover:border-zinc-700/70 dark:hover:opacity-95'
      }`}
    >
      <div
        onClick={() => onFocusClick(project.slug)}
        role="button"
        tabIndex={0}
        aria-expanded={isActive}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            onFocusClick(project.slug)
          }
        }}
        className="cursor-pointer p-5 sm:p-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-xs uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              {t.projectLabel} {String(project.order).padStart(2, '0')}
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-zinc-400 transition-transform duration-300 dark:text-zinc-500 ${
                isActive ? 'rotate-180 text-zinc-900 dark:text-zinc-200' : ''
              }`}
              aria-hidden="true"
            />
          </div>

          {project.hardware && (
            <span
              dir="ltr"
              className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-100 px-3 py-1 font-mono text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-300"
            >
              <Cpu
                className="h-3.5 w-3.5 shrink-0 text-zinc-500 dark:text-zinc-400"
                aria-hidden="true"
              />
              <span className="truncate">{project.hardware}</span>
            </span>
          )}
        </div>

        <div className="mt-3 space-y-1.5">
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900 sm:text-2xl dark:text-zinc-100">
            {project.title}
          </h2>
          <p className="text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
            {project.subtitle}
          </p>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {isActive && (
          <motion.div
            key="expanded-content"
            initial={{ opacity: 0, height: 0, filter: 'blur(6px)' }}
            animate={{ opacity: 1, height: 'auto', filter: 'blur(0px)' }}
            exit={{ opacity: 0, height: 0, filter: 'blur(6px)' }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="space-y-5 border-t border-zinc-200/80 px-5 pt-5 pb-6 sm:px-7 sm:pb-7 dark:border-zinc-800/70">
              {project.metrics.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-3">
                  {project.metrics.map((metric) => (
                    <div
                      key={metric.label}
                      className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800/80 dark:bg-zinc-950/60"
                    >
                      <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                        {metric.label}
                      </p>
                      <p className="mt-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {metric.value}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {project.stack.length > 0 && (
                <ul aria-label="Project stack" className="flex flex-wrap gap-2">
                  {project.stack.map((tech) => (
                    <li
                      key={tech}
                      dir="ltr"
                      className="rounded-full border border-zinc-200 bg-zinc-100 px-3 py-1 font-mono text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-300"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              )}

              {project.summary && (
                <div className="rounded-xl border border-zinc-200 bg-zinc-50/90 p-4 text-sm leading-relaxed text-zinc-700 dark:border-zinc-800/70 dark:bg-zinc-950/40 dark:text-zinc-300">
                  <p className="mb-1.5 font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                    {t.architectureSummary}
                  </p>
                  <p>{project.summary}</p>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {nextProjectSlug ? (
                  <button
                    type="button"
                    onClick={() => onNextClick(nextProjectSlug)}
                    aria-label={t.nextProject}
                    title={t.nextProject}
                    className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-zinc-200 bg-white p-2.5 text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-200 dark:hover:border-zinc-600 dark:hover:bg-zinc-800"
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onBackToTopClick}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-200 dark:hover:border-zinc-600 dark:hover:bg-zinc-800"
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    <span>{t.backToTop}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onOpenDrawer(project)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-900 bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:border-zinc-200 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
                >
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  <span>{t.architectureBenchmarks}</span>
                </button>

                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition-colors hover:border-zinc-300 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:bg-zinc-800/80"
                  >
                    <FolderGit2 className="h-4 w-4" aria-hidden="true" />
                    <span>{t.repository}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  )
}

interface ProjectStageProps {
  lang: Lang
}

/**
 * Scroll-driven expandable project feed with sticky project tracker and localized drawer.
 */
export function ProjectStage({ lang }: ProjectStageProps) {
  const projects = useProjects(lang)
  const t = TRANSLATIONS[lang].projects

  const [activeSlug, setActiveSlug] = useState<string>(() => projects[0]?.slug ?? '')
  const [manualTargetSlug, setManualTargetSlug] = useState<string | null>(null)
  const [drawerSlug, setDrawerSlug] = useState<string | null>(null)

  const cardRefs = useRef<Record<string, HTMLElement | null>>({})
  const visibleMapRef = useRef<Record<string, boolean>>({})
  const manualTargetRef = useRef<string | null>(null)
  const scrollAlignTimerRef = useRef<number | null>(null)
  const scrollReleaseTimerRef = useRef<number | null>(null)

  const drawerProject = drawerSlug
    ? projects.find((project) => project.slug === drawerSlug) ?? null
    : null

  const selectCenteredVisibleCard = useCallback(() => {
    if (manualTargetRef.current !== null) return

    if (window.scrollY < 40 && projects[0]) {
      setActiveSlug(projects[0].slug)
      return
    }

    const lastProject = projects[projects.length - 1]
    if (
      lastProject &&
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40
    ) {
      setActiveSlug(lastProject.slug)
      return
    }

    const viewportCenter = window.innerHeight / 2
    let closestSlug: string | null = null
    let closestDistance = Number.POSITIVE_INFINITY

    for (const project of projects) {
      if (!visibleMapRef.current[project.slug]) continue
      const node = cardRefs.current[project.slug]
      if (!node) continue

      const rect = node.getBoundingClientRect()
      const cardCenter = rect.top + rect.height / 2
      const distance = Math.abs(cardCenter - viewportCenter)
      if (distance < closestDistance) {
        closestDistance = distance
        closestSlug = project.slug
      }
    }

    if (closestSlug) {
      setActiveSlug(closestSlug)
    }
  }, [projects])

  const handleVisibilityChange = useCallback(
    (slug: string, visible: boolean) => {
      visibleMapRef.current[slug] = visible
      selectCenteredVisibleCard()
    },
    [selectCenteredVisibleCard],
  )

  useEffect(() => {
    const onScroll = () => selectCenteredVisibleCard()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [selectCenteredVisibleCard])

  useEffect(() => {
    return () => {
      if (scrollAlignTimerRef.current !== null) {
        window.clearTimeout(scrollAlignTimerRef.current)
      }
      if (scrollReleaseTimerRef.current !== null) {
        window.clearTimeout(scrollReleaseTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (!drawerSlug) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDrawerSlug(null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [drawerSlug])

  const scrollToProject = (slug: string) => {
    if (scrollAlignTimerRef.current !== null) {
      window.clearTimeout(scrollAlignTimerRef.current)
    }
    if (scrollReleaseTimerRef.current !== null) {
      window.clearTimeout(scrollReleaseTimerRef.current)
    }

    manualTargetRef.current = slug
    setManualTargetSlug(slug)
    setActiveSlug(slug)

    const alignCard = () => {
      const node = cardRefs.current[slug]
      if (!node) return
      node.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }

    alignCard()
    scrollAlignTimerRef.current = window.setTimeout(() => {
      alignCard()
    }, 340)

    scrollReleaseTimerRef.current = window.setTimeout(() => {
      manualTargetRef.current = null
      setManualTargetSlug(null)
    }, 1050)
  }

  const scrollToTopAndFocusFirst = () => {
    const firstSlug = projects[0]?.slug
    if (!firstSlug) return

    if (scrollAlignTimerRef.current !== null) {
      window.clearTimeout(scrollAlignTimerRef.current)
    }
    if (scrollReleaseTimerRef.current !== null) {
      window.clearTimeout(scrollReleaseTimerRef.current)
    }

    manualTargetRef.current = firstSlug
    setManualTargetSlug(firstSlug)
    setActiveSlug(firstSlug)

    window.scrollTo({ top: 0, behavior: 'smooth' })
    scrollAlignTimerRef.current = window.setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }, 340)

    scrollReleaseTimerRef.current = window.setTimeout(() => {
      manualTargetRef.current = null
      setManualTargetSlug(null)
    }, 1050)
  }

  if (projects.length === 0) {
    return (
      <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-sm text-zinc-600 dark:border-zinc-800/80 dark:bg-zinc-900/40 dark:text-zinc-400">
        {t.empty}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label={t.selectAriaLabel}
        className="sticky top-4 z-30 grid grid-cols-2 gap-1.5 rounded-2xl border border-zinc-200/90 bg-white/85 p-2 shadow-lg shadow-zinc-200/60 backdrop-blur-md sm:grid-cols-3 dark:border-zinc-800/90 dark:bg-zinc-950/85 dark:shadow-2xl dark:shadow-black/50"
      >
        {projects.map((project) => {
          const isSelected = project.slug === activeSlug

          return (
            <button
              key={project.slug}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => scrollToProject(project.slug)}
              className={`relative min-w-0 cursor-pointer rounded-xl px-3 py-2 text-start transition-colors ${
                isSelected
                  ? 'text-zinc-900 dark:text-zinc-100'
                  : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              {isSelected && (
                <motion.div
                  layoutId="activeProjectPill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl border border-zinc-300 bg-zinc-100 dark:border-zinc-700/80 dark:bg-zinc-800/90"
                />
              )}
              <div className="relative z-10 flex min-w-0 items-center gap-2">
                <span className="shrink-0 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  {String(project.order).padStart(2, '0')}
                </span>
                <span className="truncate text-xs font-medium sm:text-sm">
                  {project.title}
                </span>
              </div>
            </button>
          )
        })}
      </div>

      <section aria-label={t.stageAriaLabel} className="space-y-4 pb-16">
        {projects.map((project, index) => {
          const nextProjectSlug = projects[index + 1]?.slug ?? null

          return (
            <ProjectFeedCard
              key={project.slug}
              lang={lang}
              project={project}
              isFocused={project.slug === activeSlug}
              manualTargetSlug={manualTargetSlug}
              nextProjectSlug={nextProjectSlug}
              onVisibilityChange={handleVisibilityChange}
              onFocusClick={scrollToProject}
              onNextClick={scrollToProject}
              onBackToTopClick={scrollToTopAndFocusFirst}
              onOpenDrawer={(item) => setDrawerSlug(item.slug)}
              registerRef={(slug, node) => {
                cardRefs.current[slug] = node
              }}
            />
          )
        })}
      </section>

      <ProjectDrawer
        lang={lang}
        project={drawerProject}
        onClose={() => setDrawerSlug(null)}
      />
    </div>
  )
}
