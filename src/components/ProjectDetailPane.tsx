import { Cpu } from 'lucide-react'
import {
  useEffect,
  useImperativeHandle,
  useRef,
  type FocusEvent,
  type KeyboardEvent,
  type Ref,
} from 'react'
import { NAV_CONFIG } from '../config/navigation'
import type { ProjectItem } from '../hooks/useProjects'
import { TRANSLATIONS, type Lang } from '../i18n/translations'
import { UI_CLASSES } from '../styles/ui'
import { scrollDetailPaneIntoViewIfObscured } from '../utils/sidebarGeometry'
import type { MediaModalItem } from './MediaModalViewer'
import {
  ProjectActionLinks,
  ProjectMarkdownBody,
  ProjectMediaView,
} from './ProjectStage'
import { ProjectDiagramFrame, TechTagList } from './shared/UiPrimitives'

interface ProjectDetailPaneProps {
  ref?: Ref<HTMLDivElement>
  lang: Lang
  project: ProjectItem
  onOpenMedia: (media: MediaModalItem) => void
  onReturnToSidebar: () => void
}

/**
 * חלונית הפירוט המרכזית (Detail Pane) לתצוגת דסקטופ (`lg:` ומעלה):
 * - בעלת גלילה פנימית עצמאית (`overflow-y-auto h-full`) המתאפסת אוטומטית לראש החלונית בכל מעבר פרויקט.
 * - נגישה לפוקוס (`tabIndex={0}`) ומחזירה פוקוס אל הכרטיס הפעיל בסרגל באמצעות `ArrowRight` (עברית) או `ArrowLeft` (אנגלית).
 */
export function ProjectDetailPane({
  ref,
  lang,
  project,
  onOpenMedia,
  onReturnToSidebar,
}: ProjectDetailPaneProps) {
  const t = TRANSLATIONS[lang].projects
  const paneRef = useRef<HTMLDivElement | null>(null)

  useImperativeHandle(ref, () => paneRef.current as HTMLDivElement, [])

  // איפוס חלק לראש הפרויקט בכל החלפת activeSlug או שפה
  useEffect(() => {
    const pane = paneRef.current
    if (!pane) return
    pane.scrollTo({ top: 0, behavior: 'instant' })
  }, [project.slug, lang])

  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    const relatedTarget = event.relatedTarget as Node | null
    if (relatedTarget && paneRef.current?.contains(relatedTarget)) {
      return
    }
    scrollDetailPaneIntoViewIfObscured(paneRef.current, NAV_CONFIG)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const returnKey = lang === 'he' ? 'ArrowRight' : 'ArrowLeft'
    if (event.key !== returnKey) return

    const activeEl = document.activeElement
    if (!paneRef.current || !activeEl || !paneRef.current.contains(activeEl)) return

    const tagName = activeEl instanceof HTMLElement ? activeEl.tagName : ''
    const isTextInput =
      tagName === 'INPUT' ||
      tagName === 'TEXTAREA' ||
      tagName === 'SELECT' ||
      (activeEl instanceof HTMLElement && activeEl.isContentEditable)
    if (isTextInput) return

    event.preventDefault()
    onReturnToSidebar()
  }

  const hasEmbeddedDiagram = project.content.includes('![')

  return (
    <div
      ref={paneRef}
      tabIndex={0}
      onFocus={handleFocus}
      onKeyDown={handleKeyDown}
      data-testid="project-detail-pane"
      aria-label={project.title}
      className="custom-scrollbar h-full overflow-y-auto rounded-2xl pe-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 lg:pe-4"
    >
      <article
        data-project-slug={project.slug}
        data-active="true"
        className="rounded-2xl border-2 border-sky-600/80 bg-surface-light p-6 shadow-md shadow-slate-900/10 xl:p-7 dark:border-border-dark dark:bg-surface-dark dark:shadow-none"
      >
        {/* כותרת עליונה, תגית חומרה ורצועת תגי טכנולוגיה */}
        <header className="mb-5 space-y-3 border-b border-border-light/80 pb-5 dark:border-border-dark">
          {project.hardware && (
            <div className="flex flex-wrap items-center">
              <span dir="ltr" className={UI_CLASSES.statusBadge}>
                <Cpu className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{project.hardware}</span>
              </span>
            </div>
          )}

          <div className="space-y-1.5">
            <h2 className="text-2xl font-bold leading-snug tracking-tight text-slate-900 xl:text-[28px] dark:text-slate-200">
              {project.title}
            </h2>
            <p className="text-base leading-relaxed text-slate-700 xl:text-[17px] dark:text-slate-400">
              {project.subtitle}
            </p>
          </div>

          <TechTagList items={project.stack} ariaLabel={t.projectStackAriaLabel} compact />
        </header>

        {/* תוכן זורם סביב רכיב המדיה הראשית (16:9) */}
        <div className="flow-root">
          <div className="mb-4 lg:w-[46%] rtl:lg:float-left rtl:lg:mr-6 ltr:lg:float-right ltr:lg:ml-6">
            <ProjectMediaView
              lang={lang}
              project={project}
              isAnimatedMediaActive={true}
              onOpenMedia={onOpenMedia}
            />
          </div>

          <ProjectMarkdownBody content={project.content} />
        </div>

        {/* תיבת דיאגרמת ארכיטקטורה וזרימת נתונים מעוגנת בתחתית (עבור פרויקטים ללא תמונה מוטמעת בגוף) */}
        {project.thumbnail && !hasEmbeddedDiagram && (
          <div
            data-testid="detail-architecture-box"
            className="mt-6 space-y-3 rounded-xl border border-border-light bg-surface-light-alt p-4 dark:border-border-dark dark:bg-surface-dark-alt"
          >
            <h3 className="font-tech-btn text-xs font-semibold uppercase tracking-wider text-sky-800 dark:text-sky-300">
              {t.architectureFlowTitle}
            </h3>
            <ProjectDiagramFrame src={project.thumbnail} alt={project.title} />
          </div>
        )}

        {/* שורת קישורי פעולה בתחתית */}
        <div className="mt-6 border-t border-border-light/80 pt-5 dark:border-border-dark">
          <ProjectActionLinks lang={lang} project={project} />
        </div>
      </article>
    </div>
  )
}
