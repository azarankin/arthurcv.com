import { AppWindow, Cpu, FileText, FolderGit2, Play } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import { PROFILE_LINKS } from '../config/site'
import { useIsDesktop } from '../hooks/useIsDesktop'
import { useProjects, type ProjectItem } from '../hooks/useProjects'
import { useProjectTransition } from '../hooks/useProjectTransition'
import { TRANSLATIONS, type Lang } from '../i18n/translations'
import { UI_CLASSES } from '../styles/ui'
import { scrollDetailPaneIntoViewIfObscured } from '../utils/sidebarGeometry'
import { LinkedInIcon } from './LinkedInIcon'
import type { MediaModalItem } from './MediaModalViewer'
import { ProjectCarousel } from './ProjectCarousel'
import { ProjectDetailPane } from './ProjectDetailPane'
import { ProjectSidebar, type ProjectSidebarHandle } from './ProjectSidebar'
import {
  ExternalLinkButton,
  ProjectAppPreview,
  ProjectDiagramFrame,
  ProjectGifFrame,
  ProjectVideoFacade,
  TechTagList,
} from './shared/UiPrimitives'

interface ProjectMediaViewProps {
  lang: Lang
  project: ProjectItem
  isAnimatedMediaActive: boolean
  onOpenMedia: (media: MediaModalItem) => void
}

/**
 * מציג את המדיה הראשית של הפרויקט ביחס 16:9 קבוע מראש:
 * - YouTube: תצוגת Facade נקייה (Thumbnail + כפתור Play מרכזי) + כפתור "הפעל את הסרטון" מתחתיה.
 * - GIF: מרנדר את ה-GIF ב-DOM אך ורק במצב active או pre-expanded עם loading="lazy" ו-decoding="async"; לחיצה פותחת תצוגה מוגדלת ב-Modal.
 * - App: תמונת ממשק ביחס 16:9 קבוע + כפתור "הרץ את האפליקציה" / "Run the Application" הפותח את סביבת ההרצה ב-Modal.
 * - PDF: תצוגה מקדימה + כפתורי פתיחת PDF דו-לשוניים במודאל.
 */
export function ProjectMediaView({
  lang,
  project,
  isAnimatedMediaActive,
  onOpenMedia,
}: ProjectMediaViewProps) {
  const t = TRANSLATIONS[lang].projects

  if (project.mediaType === 'youtube' && project.youtubeId) {
    const openVideoModal = () =>
      onOpenMedia({
        type: 'youtube',
        youtubeId: project.youtubeId!,
        title: project.title,
      })

    return (
      <div className="space-y-3 rounded-xl border border-border-light bg-surface-light-alt p-3.5 dark:border-border-dark dark:bg-surface-dark-alt">
        <ProjectVideoFacade
          lang={lang}
          title={project.title}
          youtubeId={project.youtubeId}
          fallbackThumbnail={project.thumbnail}
          onPlay={openVideoModal}
        />

        <button
          type="button"
          onClick={openVideoModal}
          className={`${UI_CLASSES.btnPrimary} w-full justify-center whitespace-nowrap px-3 py-2 text-xs sm:text-[13px]`}
        >
          <Play className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
          <span>{t.playVideo}</span>
        </button>
      </div>
    )
  }

  if (project.mediaType === 'gif' && project.gifUrl) {
    return (
      <ProjectGifFrame
        gifUrl={project.gifUrl}
        fallbackThumbnail={project.thumbnail}
        title={project.title}
        demoLabel={t.gifDemoLabel}
        expandLabel={t.gifExpandLabel}
        isAnimatedMediaActive={isAnimatedMediaActive}
        onOpen={() =>
          onOpenMedia({
            type: 'gif',
            url: project.gifUrl!,
            title: project.title,
          })
        }
      />
    )
  }

  if (project.mediaType === 'app') {
    const openAppModal = () =>
      onOpenMedia({
        type: 'app',
        title: project.title,
        appUrl: project.appUrl,
        thumbnail: project.thumbnail,
        hardware: project.hardware,
      })

    return (
      <div className="space-y-3 rounded-xl border border-border-light bg-surface-light-alt p-3.5 dark:border-border-dark dark:bg-surface-dark-alt">
        <ProjectAppPreview
          thumbnail={project.thumbnail}
          title={project.title}
          runLabel={t.runApp}
          onOpen={openAppModal}
        />

        <button
          type="button"
          onClick={openAppModal}
          data-testid="run-app-button"
          className={`${UI_CLASSES.btnPrimary} w-full justify-center whitespace-nowrap px-3 py-2 text-xs sm:text-[13px]`}
        >
          <AppWindow className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{t.runApp}</span>
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-3 rounded-xl border border-border-light bg-surface-light-alt p-3.5 dark:border-border-dark dark:bg-surface-dark-alt">
      <div className="font-tech-btn flex items-center gap-2 text-xs uppercase tracking-wider text-sky-700 dark:text-sky-400">
        <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{t.pdfPreviewEyebrow}</span>
      </div>

      {project.thumbnail && <ProjectDiagramFrame src={project.thumbnail} alt={project.title} />}

      {(project.pdfHeUrl || project.pdfEnUrl) && (
        <div className="grid grid-cols-2 gap-2">
          {project.pdfHeUrl && (
            <button
              type="button"
              dir="rtl"
              data-pdf-route={`/${lang}/${project.slug}/he/pdf`}
              onClick={() =>
                onOpenMedia({
                  type: 'pdf',
                  url: project.pdfHeUrl!,
                  title: project.title,
                  docLang: 'he',
                })
              }
              className={`${UI_CLASSES.btnPrimary} justify-center whitespace-nowrap px-2.5 py-2 text-xs sm:text-[13px]`}
            >
              <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.downloadPdfHe}</span>
            </button>
          )}

          {project.pdfEnUrl && (
            <button
              type="button"
              dir="ltr"
              data-pdf-route={`/${lang}/${project.slug}/en/pdf`}
              onClick={() =>
                onOpenMedia({
                  type: 'pdf',
                  url: project.pdfEnUrl!,
                  title: project.title,
                  docLang: 'en',
                })
              }
              className={`${UI_CLASSES.btnSecondary} justify-center whitespace-nowrap px-2.5 py-2 text-xs sm:text-[13px]`}
            >
              <FileText className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400" aria-hidden="true" />
              <span>{t.downloadPdfEn}</span>
            </button>
          )}
        </div>
      )}

      {project.secondaryVideos && project.secondaryVideos.length > 0 && (
        <div
          data-testid="secondary-videos-row"
          className="grid grid-cols-3 gap-1.5"
        >
          {project.secondaryVideos.map((video) => {
            const videoLabel = lang === 'he' ? video.labelHe : video.labelEn
            return (
              <button
                key={video.slug}
                type="button"
                data-testid={`secondary-video-btn-${video.slug}`}
                onClick={() =>
                  onOpenMedia({
                    type: 'youtube',
                    youtubeId: video.youtubeId,
                    title: `${project.title} — ${videoLabel}`,
                    videoSlug: video.slug,
                  })
                }
                className="font-tech-btn inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-border-light bg-transparent px-2 py-1.5 text-[11px] font-medium whitespace-nowrap text-slate-700 transition-colors hover:border-sky-500/70 hover:bg-surface-light-hover hover:text-slate-900 dark:border-slate-600/80 dark:bg-transparent dark:text-slate-300 dark:hover:border-sky-400/70 dark:hover:bg-surface-dark-hover dark:hover:text-sky-200"
              >
                <Play className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{videoLabel}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

interface ProjectMarkdownBodyProps {
  content: string
}

/**
 * מרנדר את גוף ה-Markdown המלא בזרימה צמודה סביב תיבת המדיה הצפה ובהתרחבות לרוחב מלא מיד מתחתיה.
 */
export function ProjectMarkdownBody({ content }: ProjectMarkdownBodyProps) {
  return (
    <div className="space-y-3.5 text-base leading-relaxed text-slate-700 md:text-[17px] dark:text-slate-300">
      <ReactMarkdown
        components={{
          h2: ({ children }) => (
            <h3 className="mt-6 overflow-hidden border-b border-border-light/80 pb-2 text-lg font-semibold text-slate-900 first:mt-0 sm:text-xl dark:border-border-dark dark:text-slate-200">
              {children}
            </h3>
          ),
          h3: ({ children }) => (
            <h4 className="mt-5 text-base font-semibold text-slate-800 sm:text-[17px] dark:text-sky-300">
              {children}
            </h4>
          ),
          p: ({ children }) => (
            <p className="text-base leading-relaxed text-slate-700 md:text-[17px] dark:text-slate-300">
              {children}
            </p>
          ),
          ul: ({ children }) => (
            <ul className="list-disc list-outside space-y-2 ps-5 text-base leading-relaxed text-slate-700 md:text-[17px] dark:text-slate-300">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal list-outside space-y-2 ps-5 text-base leading-relaxed text-slate-700 md:text-[17px] dark:text-slate-300">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
          strong: ({ children }) => (
            <strong className="font-semibold text-slate-950 dark:text-slate-100">{children}</strong>
          ),
          img: ({ src, alt }) => (
            <img
              src={src}
              alt={alt ?? ''}
              width={480}
              height={270}
              loading="lazy"
              decoding="async"
              className="clear-both my-4 block aspect-video w-full max-w-xl rounded-xl border border-sky-200/80 bg-[#09090b] object-contain p-1 dark:border-sky-800/60"
            />
          ),
          pre: ({ children }) => (
            <pre
              dir="ltr"
              className="clear-both my-4 overflow-x-auto rounded-xl border border-border-light bg-surface-light-alt p-4 font-mono text-[13px] leading-relaxed text-slate-900 sm:text-sm [&_code]:border-0 [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-inherit dark:border-border-dark dark:bg-surface-dark-alt dark:text-sky-200"
            >
              {children}
            </pre>
          ),
          code: ({ children }) => (
            <code
              dir="ltr"
              className="rounded border border-border-light bg-surface-light-alt px-1.5 py-0.5 font-mono text-[13.5px] text-slate-800 sm:text-sm dark:border-slate-600 dark:bg-surface-dark-hover dark:text-sky-200"
            >
              {children}
            </code>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}

interface ProjectActionLinksProps {
  lang: Lang
  project: ProjectItem
}

/**
 * מציג את שורת הקישורים התחתונה של הפרויקט (קוד מקור GitHub וקישור לפוסט או לפרופיל ב-LinkedIn).
 */
export function ProjectActionLinks({ lang, project }: ProjectActionLinksProps) {
  const t = TRANSLATIONS[lang].projects
  const linkedinHref = project.linkedinPostUrl ?? PROFILE_LINKS.linkedin
  const linkedinLabel = t.linkedinPost

  return (
    <div className="flex flex-wrap items-center gap-3">
      {project.githubUrl && (
        <ExternalLinkButton
          href={project.githubUrl}
          label={t.githubSource}
          icon={<FolderGit2 className="h-4 w-4 text-slate-50 dark:text-slate-950" aria-hidden="true" />}
          variant="primary"
        />
      )}

      <ExternalLinkButton
        href={linkedinHref}
        label={linkedinLabel}
        icon={<LinkedInIcon className="h-4 w-4 text-sky-600 dark:text-sky-400" />}
      />
    </div>
  )
}

interface ProjectCardHeaderProps {
  project: ProjectItem
  isActive: boolean
  onSelect: (slug: string) => void
}

/**
 * כותרת כרטיס הפרויקט הכוללת תגית חומרה, כותרת ראשית ותת-כותרת קצרה (ללא מספור וללא אייקוני חיצים).
 */
function ProjectCardHeader({ project, isActive, onSelect }: ProjectCardHeaderProps) {
  return (
    <div
      onClick={() => onSelect(project.slug)}
      role="button"
      tabIndex={0}
      aria-expanded={isActive}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect(project.slug)
        }
      }}
      className="cursor-pointer focus:outline-none"
    >
      {project.hardware && (
        <div className="mb-2 flex flex-wrap items-center">
          <span dir="ltr" className={UI_CLASSES.statusBadge}>
            <Cpu className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{project.hardware}</span>
          </span>
        </div>
      )}

      <div className="space-y-1.5">
        <h2
          className={`font-semibold leading-snug tracking-tight text-slate-900 dark:text-slate-200 ${
            isActive ? 'text-2xl sm:text-[26px]' : 'text-xl sm:text-2xl'
          }`}
        >
          {project.title}
        </h2>
        <p className="text-base leading-relaxed text-slate-700 md:text-[17px] dark:text-slate-400">
          {project.subtitle}
        </p>
      </div>
    </div>
  )
}

interface ProjectFeedCardProps {
  lang: Lang
  project: ProjectItem
  isActive: boolean
  isPreExpanded: boolean
  isExpanded: boolean
  onSelect: (slug: string) => void
  onOpenMedia: (media: MediaModalItem) => void
  registerRef: (slug: string, node: HTMLElement | null) => void
}

/**
 * כרטיס פרויקט ממוזער/מורחב: במצב פתוח משתמש בקונטיינר flow-root אחד עם ציפת תיבת המדיה לפי שפה
 * ומעביר את תגיות הטכנולוגיה לתחתית הפוסט מעל כפתורי הקישור.
 */
function ProjectFeedCard({
  lang,
  project,
  isActive,
  isPreExpanded,
  isExpanded,
  onSelect,
  onOpenMedia,
  registerRef,
}: ProjectFeedCardProps) {
  return (
    <article
      ref={(node) => registerRef(project.slug, node)}
      id={`project-${project.slug}`}
      data-project-slug={project.slug}
      data-active={isActive ? 'true' : 'false'}
      data-pre-expanded={isPreExpanded ? 'true' : 'false'}
      data-expanded={isExpanded ? 'true' : 'false'}
      aria-label={project.title}
      className={`scroll-mt-48 rounded-2xl border-2 transition-colors duration-200 ${
        isActive
          ? 'border-sky-600 bg-surface-light-hover shadow-md shadow-slate-900/10 dark:border-sky-400/80 dark:bg-surface-dark-alt dark:shadow-none'
          : 'border-border-light bg-surface-light opacity-95 hover:border-slate-500 hover:opacity-100 dark:border-border-dark dark:bg-surface-dark dark:opacity-95 dark:hover:border-slate-500 dark:hover:opacity-100'
      }`}
    >
      {isExpanded ? (
        <div className="p-5 sm:p-7">
          {/* קונטיינר זורם אחד: בדסקטופ המדיה צפה (שמאל בעברית / ימין באנגלית), במובייל נערמת מתחת לכותרת */}
          <div className="flex flex-col md:flow-root">
            <div className="order-2 mb-4 md:order-none md:w-[44%] rtl:md:float-left rtl:md:mr-6 ltr:md:float-right ltr:md:ml-6">
              <ProjectMediaView
                lang={lang}
                project={project}
                isAnimatedMediaActive={isActive || isPreExpanded}
                onOpenMedia={onOpenMedia}
              />
            </div>

            <div className="order-1 mb-3 md:order-none">
              <ProjectCardHeader project={project} isActive={isActive} onSelect={onSelect} />
            </div>

            <div className="order-3 md:order-none">
              <ProjectMarkdownBody content={project.content} />
            </div>
          </div>

          {/* תגיות Stack בתחתית הפוסט מעל כפתורי הקישור */}
          <div className="mt-6 space-y-4 border-t border-border-light/80 pt-5 dark:border-border-dark">
            <TechTagList
              items={project.stack}
              ariaLabel={TRANSLATIONS[lang].projects.projectStackAriaLabel}
              compact
            />
            <ProjectActionLinks lang={lang} project={project} />
          </div>
        </div>
      ) : (
        <div className="p-4 sm:p-5">
          <ProjectCardHeader project={project} isActive={isActive} onSelect={onSelect} />
        </div>
      )}
    </article>
  )
}

export interface ExternalProjectSelectRequest {
  slug: string
  token: number
  focusAndScrollTop: boolean
}

interface ProjectStageProps {
  lang: Lang
  isModalOpen: boolean
  pinnedSlug?: string | null
  initialActiveSlug?: string
  externalSelectRequest?: ExternalProjectSelectRequest | null
  onUserSelectProject?: (slug: string) => void
  onActiveSlugChange?: (slug: string) => void
  onOpenMedia: (media: MediaModalItem) => void
}

/**
 * פיד פרויקטים רספונסיבי:
 * - מתחת ל-`lg` (< 1024px): מציג את ה-ProjectCarousel האופקית והפיד האנכי עם Pre-Expand & Handoff ללא שינוי.
 * - מ-`lg` ומעלה (>= 1024px): מציג פריסת Master-Detail Split View (סרגל ניווט צידי + חלונית פירוט מרכזית).
 */
export function ProjectStage({
  lang,
  isModalOpen,
  pinnedSlug = null,
  initialActiveSlug,
  externalSelectRequest = null,
  onUserSelectProject,
  onActiveSlugChange,
  onOpenMedia,
}: ProjectStageProps) {
  const rawProjects = useProjects(lang)
  const projects = useMemo(() => {
    if (!pinnedSlug) return rawProjects
    const pinnedProject = rawProjects.find((p) => p.slug === pinnedSlug)
    if (!pinnedProject) return rawProjects
    return [pinnedProject, ...rawProjects.filter((p) => p.slug !== pinnedSlug)]
  }, [pinnedSlug, rawProjects])
  const t = TRANSLATIONS[lang].projects

  const stickyCarouselRef = useRef<HTMLDivElement | null>(null)
  const feedSectionRef = useRef<HTMLElement | null>(null)
  const cardRefs = useRef<Record<string, HTMLElement | null>>({})
  const sidebarRef = useRef<ProjectSidebarHandle | null>(null)
  const detailPaneRef = useRef<HTMLDivElement | null>(null)
  const isDesktop = useIsDesktop()

  const {
    activeSlug,
    preExpandedNextSlug,
    preExpandedPrevSlug,
    closingSlug,
    phase,
    transitionToProject,
    selectProjectDirect,
  } = useProjectTransition({
    projects,
    cardRefs,
    stickyCarouselRef,
    isPaused: isModalOpen || isDesktop,
    initialSlug: initialActiveSlug,
    onActiveSlugChange,
  })

  const focusLoadedProject = useCallback(
    (slug: string) => {
      if (isDesktop) {
        sidebarRef.current?.scrollToTopSmooth()
        window.requestAnimationFrame(() => {
          detailPaneRef.current?.focus({ preventScroll: false })
        })
      } else {
        window.requestAnimationFrame(() => {
          const cardEl = cardRefs.current[slug]
          if (cardEl) {
            cardEl.setAttribute('tabindex', '-1')
            cardEl.focus({ preventScroll: false })
          }
        })
      }
    },
    [isDesktop],
  )

  // מיקוד וגלילה ראשונית של הקרוסלה בכניסה ישירה דרך URL עם slug
  const initialPinnedHandledRef = useRef(false)
  useEffect(() => {
    if (initialPinnedHandledRef.current) return
    if (!pinnedSlug) return
    initialPinnedHandledRef.current = true
    focusLoadedProject(pinnedSlug)
  }, [focusLoadedProject, pinnedSlug])

  // סנכרון בחירת פרויקט מבחוץ (popstate)
  useEffect(() => {
    if (!externalSelectRequest) return
    selectProjectDirect(externalSelectRequest.slug)
    if (externalSelectRequest.focusAndScrollTop) {
      focusLoadedProject(externalSelectRequest.slug)
    }
  }, [externalSelectRequest, focusLoadedProject, selectProjectDirect])

  /**
   * בבחירת פרויקט בדסקטופ: מאפס את הגלילה הפנימית של חלונית הפירוט (ב-ProjectDetailPane),
   * מעדכן את ה-URL ב-pushState וגולל חלקית את החלון הראשי לראש החלונית אם ראשה מוסתר.
   */
  const handleDesktopSelectProject = useCallback(
    (slug: string) => {
      selectProjectDirect(slug)
      scrollDetailPaneIntoViewIfObscured(detailPaneRef.current)
      onUserSelectProject?.(slug)
    },
    [onUserSelectProject, selectProjectDirect],
  )

  const handleMobileSelectProject = useCallback(
    (slug: string) => {
      const isLandscapeMobile = window.matchMedia(
        '(max-width: 1023px) and (orientation: landscape)',
      ).matches
      if (isLandscapeMobile) {
        selectProjectDirect(slug)
        window.requestAnimationFrame(() => {
          const feedEl = feedSectionRef.current
          const cardEl = cardRefs.current[slug]
          if (feedEl && cardEl) {
            const top = Math.max(0, cardEl.offsetTop - feedEl.offsetTop)
            feedEl.scrollTo({ top, behavior: 'smooth' })
          }
        })
      } else {
        transitionToProject(slug, 'click')
      }
      onUserSelectProject?.(slug)
    },
    [onUserSelectProject, selectProjectDirect, transitionToProject],
  )

  if (projects.length === 0) {
    return (
      <div className={UI_CLASSES.sectionCard}>
        <p className="text-base text-slate-600 dark:text-slate-400">{t.empty}</p>
      </div>
    )
  }

  const activeProject = projects.find((project) => project.slug === activeSlug) ?? projects[0]

  return (
    <>
      {/* פריסת מובייל וטאבלט (< 1024px): ב-Portrait ערימה אנכית; ב-Landscape שתי עמודות עם סרגל צר */}
      <div className="mobile-stage-shell block space-y-4 lg:hidden">
        <ProjectCarousel
          lang={lang}
          projects={projects}
          activeSlug={activeSlug}
          pinnedSlug={pinnedSlug}
          onSelectProject={handleMobileSelectProject}
          stickyRef={stickyCarouselRef}
        />

        <section
          ref={feedSectionRef}
          aria-label={t.stageAriaLabel}
          data-testid="project-feed-section"
          data-transition-phase={phase}
          data-pre-expanded-next={preExpandedNextSlug ?? ''}
          data-pre-expanded-prev={preExpandedPrevSlug ?? ''}
          className="relative z-10 isolate space-y-4 pb-16 [overflow-anchor:none]"
        >
          {projects.map((project) => {
            const isActive = project.slug === activeSlug
            const isPreExpanded =
              project.slug === preExpandedNextSlug || project.slug === preExpandedPrevSlug
            const isExpanded = isActive || isPreExpanded || project.slug === closingSlug

            return (
              <ProjectFeedCard
                key={project.slug}
                lang={lang}
                project={project}
                isActive={isActive}
                isPreExpanded={isPreExpanded}
                isExpanded={isExpanded}
                onSelect={handleMobileSelectProject}
                onOpenMedia={onOpenMedia}
                registerRef={(slug, node) => {
                  cardRefs.current[slug] = node
                }}
              />
            )
          })}
        </section>
      </div>

      {/* פריסת דסקטופ (>= 1024px): Master-Detail Split View */}
      <div
        data-testid="project-split-view"
        className="hidden lg:grid lg:h-[calc(100vh-var(--header-height))] lg:grid-cols-[var(--sidebar-width)_1fr] lg:items-start lg:gap-6 lg:overflow-hidden"
      >
        <ProjectSidebar
          ref={sidebarRef}
          lang={lang}
          projects={projects}
          activeSlug={activeProject.slug}
          isDesktop={isDesktop}
          isModalOpen={isModalOpen}
          onSelectProject={handleDesktopSelectProject}
          onEnterDetail={() => detailPaneRef.current?.focus({ preventScroll: true })}
        />

        <ProjectDetailPane
          ref={detailPaneRef}
          lang={lang}
          project={activeProject}
          onOpenMedia={onOpenMedia}
          onReturnToSidebar={() => sidebarRef.current?.focusActiveCard()}
        />
      </div>
    </>
  )
}
