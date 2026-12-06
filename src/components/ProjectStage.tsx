import { AnimatePresence, motion, useInView } from 'framer-motion'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  ChevronDown,
  Cpu,
  FileText,
  FolderGit2,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import ReactMarkdown from 'react-markdown'
import { useProjects, type ProjectItem } from '../hooks/useProjects'
import { TRANSLATIONS, type Lang } from '../i18n/translations'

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
          ? 'border-2 border-zinc-200 bg-zinc-900/95 shadow-2xl shadow-black/60'
          : 'border border-zinc-800/60 bg-zinc-900/30 opacity-75 hover:border-zinc-700/70 hover:opacity-95'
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
            <span className="font-mono text-xs uppercase tracking-widest text-zinc-400">
              {t.projectLabel} {String(project.order).padStart(2, '0')}
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-zinc-500 transition-transform duration-300 ${
                isActive ? 'rotate-180 text-zinc-200' : ''
              }`}
              aria-hidden="true"
            />
          </div>

          {project.hardware && (
            <span
              dir="ltr"
              className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-950/70 px-3 py-1 font-mono text-xs text-zinc-300"
            >
              <Cpu className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
              <span className="truncate">{project.hardware}</span>
            </span>
          )}
        </div>

        <div className="mt-3 space-y-1.5">
          <h2 className="text-xl font-semibold tracking-tight text-zinc-100 sm:text-2xl">
            {project.title}
          </h2>
          <p className="text-sm leading-relaxed text-zinc-400 sm:text-base">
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
            <div className="space-y-5 border-t border-zinc-800/70 px-5 pt-5 pb-6 sm:px-7 sm:pb-7">
              {project.metrics.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-3">
                  {project.metrics.map((metric) => (
                    <div
                      key={metric.label}
                      className="rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-4"
                    >
                      <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                        {metric.label}
                      </p>
                      <p className="mt-1 text-sm font-medium text-zinc-100">{metric.value}</p>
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
                      className="rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1 font-mono text-xs text-zinc-300"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              )}

              {project.summary && (
                <div className="rounded-xl border border-zinc-800/70 bg-zinc-950/40 p-4 text-sm leading-relaxed text-zinc-300">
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
                    className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/80 p-2.5 text-zinc-200 transition-colors hover:border-zinc-600 hover:bg-zinc-800"
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onBackToTopClick}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/80 px-4 py-2 text-sm font-medium text-zinc-200 transition-colors hover:border-zinc-600 hover:bg-zinc-800"
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    <span>{t.backToTop}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onOpenDrawer(project)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-950 transition-colors hover:bg-white"
                >
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  <span>{t.architectureBenchmarks}</span>
                </button>

                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/80 px-4 py-2 text-sm font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-800/80"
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
 * Scroll-driven expandable project feed with sticky project tracker and localized architecture drawer.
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
    // Re-issue smooth scroll after the 300ms card collapse/expand finishes so scrollHeight clamping cannot cancel the upward scroll.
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
      <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-8 text-sm text-zinc-400">
        {t.empty}
      </div>
    )
  }

  const isRtl = lang === 'he'

  const drawerMarkup = (
    <AnimatePresence>
      {drawerProject && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          lang={lang}
          className="fixed inset-0 z-50 flex justify-end"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setDrawerSlug(null)}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            aria-hidden="true"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={`${drawerProject.title} ${t.architectureBenchmarks}`}
            initial={{ x: isRtl ? '-100%' : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: isRtl ? '-100%' : '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            className={`relative z-10 h-full w-full max-w-2xl overflow-y-auto bg-zinc-950 p-5 shadow-2xl sm:p-8 ${
              isRtl ? 'border-e border-zinc-800' : 'border-s border-zinc-800'
            }`}
          >
            <div className="flex items-start justify-between gap-4 border-b border-zinc-800 pb-5">
              <div className="min-w-0 space-y-1">
                <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">
                  {t.architectureBenchmarks}
                </p>
                <h3 className="text-lg font-semibold text-zinc-100 sm:text-xl">
                  {drawerProject.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setDrawerSlug(null)}
                aria-label={t.closeDrawer}
                className="shrink-0 cursor-pointer rounded-lg border border-zinc-800 bg-zinc-900 p-2 text-zinc-400 transition-colors hover:border-zinc-700 hover:text-zinc-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 space-y-4 text-sm leading-relaxed text-zinc-300">
              <ReactMarkdown
                components={{
                  h2: ({ children }) => (
                    <h4 className="mt-6 border-b border-zinc-800/80 pb-2 text-base font-semibold text-zinc-100 first:mt-0">
                      {children}
                    </h4>
                  ),
                  h3: ({ children }) => (
                    <h5 className="mt-4 text-sm font-semibold text-zinc-200">{children}</h5>
                  ),
                  p: ({ children }) => (
                    <p className="text-sm leading-relaxed text-zinc-300">{children}</p>
                  ),
                  ul: ({ children }) => (
                    <ul className="list-disc space-y-2 ps-5 text-zinc-300">{children}</ul>
                  ),
                  ol: ({ children }) => (
                    <ol className="list-decimal space-y-2 ps-5 text-zinc-300">{children}</ol>
                  ),
                  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                  strong: ({ children }) => (
                    <strong className="font-semibold text-zinc-100">{children}</strong>
                  ),
                  pre: ({ children }) => (
                    <pre
                      dir="ltr"
                      className="my-4 overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-900/90 p-4 font-mono text-xs leading-relaxed text-zinc-200 [&_code]:border-0 [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-inherit"
                    >
                      {children}
                    </pre>
                  ),
                  code: ({ children }) => (
                    <code
                      dir="ltr"
                      className="rounded border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 font-mono text-xs text-zinc-200"
                    >
                      {children}
                    </code>
                  ),
                  table: ({ children }) => (
                    <div className="my-4 w-full overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-900/50">
                      <table className="w-full border-collapse text-start text-xs sm:text-sm">
                        {children}
                      </table>
                    </div>
                  ),
                  thead: ({ children }) => (
                    <thead className="border-b border-zinc-800 bg-zinc-900/90 font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                      {children}
                    </thead>
                  ),
                  tbody: ({ children }) => (
                    <tbody className="divide-y divide-zinc-800/70">{children}</tbody>
                  ),
                  tr: ({ children }) => (
                    <tr className="transition-colors hover:bg-zinc-900/40">{children}</tr>
                  ),
                  th: ({ children }) => (
                    <th className="whitespace-nowrap px-4 py-2.5 font-medium text-zinc-200">
                      {children}
                    </th>
                  ),
                  td: ({ children }) => (
                    <td className="px-4 py-2.5 text-zinc-300">{children}</td>
                  ),
                }}
              >
                {drawerProject.content}
              </ReactMarkdown>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label={t.selectAriaLabel}
        className="sticky top-4 z-30 grid grid-cols-2 gap-1.5 rounded-2xl border border-zinc-800/90 bg-zinc-950/85 p-2 shadow-2xl shadow-black/50 backdrop-blur-md sm:grid-cols-3"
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
                isSelected ? 'text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {isSelected && (
                <motion.div
                  layoutId="activeProjectPill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl border border-zinc-700/80 bg-zinc-800/90"
                />
              )}
              <div className="relative z-10 flex min-w-0 items-center gap-2">
                <span className="shrink-0 font-mono text-xs text-zinc-400">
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

      {typeof document !== 'undefined' ? createPortal(drawerMarkup, document.body) : null}
    </div>
  )
}
