import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ContactView } from './components/ContactView'
import { Hero, type ViewMode } from './components/Hero'
import { InteractiveCV } from './components/InteractiveCV'
import { MediaModalViewer, type MediaModalItem } from './components/MediaModalViewer'
import { ProjectStage, type ExternalProjectSelectRequest } from './components/ProjectStage'
import { TechTagList } from './components/shared/UiPrimitives'
import { FOOTER_TECH_STACK } from './config/site'
import { useLanguage } from './hooks/useLanguage'
import { getAllProjectSlugs, loadProjectsForLang } from './hooks/useProjects'
import { useTheme } from './hooks/useTheme'
import { TRANSLATIONS, type Lang } from './i18n/translations'
import {
  getCanonicalMediaSegment,
  hasProjectSlugInPath,
  parseCleanRoute,
  readStoredActiveProject,
  readStoredLang,
  resolveMediaForProject,
  writeStoredActiveProject,
} from './utils/urlRouting'

function resolveInitialRouteState(validSlugs: ReadonlySet<string>): {
  initialLang: Lang
  initialPinnedSlug: string | null
  initialProjectSlug: string | undefined
  initialMedia: MediaModalItem | null
  normalizeUrlTo: string | null
} {
  if (typeof window === 'undefined') {
    return {
      initialLang: 'he',
      initialPinnedSlug: null,
      initialProjectSlug: undefined,
      initialMedia: null,
      normalizeUrlTo: null,
    }
  }

  const parsed = parseCleanRoute(window.location.pathname, validSlugs)

  if (parsed.kind === 'media') {
    const projects = loadProjectsForLang(parsed.lang)
    const project = projects.find((p) => p.slug === parsed.slug)
    const resolved = project
      ? resolveMediaForProject(project, parsed.mediaSegment, parsed.lang, 'url')
      : null

    return {
      initialLang: parsed.lang,
      initialPinnedSlug: parsed.slug,
      initialProjectSlug: parsed.slug,
      initialMedia: resolved ? resolved.modalItem : null,
      normalizeUrlTo: resolved ? null : `/${parsed.lang}/${parsed.slug}`,
    }
  }

  if (parsed.kind === 'project') {
    return {
      initialLang: parsed.lang,
      initialPinnedSlug: parsed.slug,
      initialProjectSlug: parsed.slug,
      initialMedia: null,
      normalizeUrlTo: null,
    }
  }

  if (parsed.kind === 'lang_only') {
    return {
      initialLang: parsed.lang,
      initialPinnedSlug: null,
      initialProjectSlug: readStoredActiveProject(validSlugs) ?? undefined,
      initialMedia: null,
      normalizeUrlTo: null,
    }
  }

  return {
    initialLang: readStoredLang('he'),
    initialPinnedSlug: null,
    initialProjectSlug: readStoredActiveProject(validSlugs) ?? undefined,
    initialMedia: null,
    normalizeUrlTo: parsed.kind === 'invalid' ? '/' : null,
  }
}

function App() {
  const validSlugs = useMemo(() => new Set(getAllProjectSlugs()), [])
  const initialRoute = useMemo(() => resolveInitialRouteState(validSlugs), [validSlugs])

  const { lang, dir, toggleLang, setLangDirect } = useLanguage(initialRoute.initialLang)
  const { theme, toggleTheme } = useTheme()
  const [activeView, setActiveView] = useState<ViewMode>('projects')
  const [activeMedia, setActiveMedia] = useState<MediaModalItem | null>(initialRoute.initialMedia)

  const [pinnedSlug, setPinnedSlug] = useState<string | null>(initialRoute.initialPinnedSlug)
  const [externalSelectRequest, setExternalSelectRequest] =
    useState<ExternalProjectSelectRequest | null>(null)
  const latestActiveSlugRef = useRef<string>(initialRoute.initialProjectSlug ?? '')
  const popstateTokenRef = useRef(0)

  const heroT = TRANSLATIONS[lang].hero
  const footerT = TRANSLATIONS[lang].footer
  const isMediaOpen = activeMedia !== null

  // ניקוי נתיב לא חוקי ל-'/' או נורמליזציית מקטע מדיה חסר/לא מוכר ל-'/${lang}/${slug}'
  useEffect(() => {
    if (initialRoute.normalizeUrlTo) {
      window.history.replaceState(null, '', initialRoute.normalizeUrlTo)
    }
  }, [initialRoute.normalizeUrlTo])

  // סנכרון דו-כיווני עם היסטוריית הדפדפן (Back/Forward)
  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseCleanRoute(window.location.pathname, validSlugs)
      popstateTokenRef.current += 1
      const token = popstateTokenRef.current

      if (parsed.kind === 'media') {
        const projects = loadProjectsForLang(parsed.lang)
        const project = projects.find((p) => p.slug === parsed.slug)
        const resolved = project
          ? resolveMediaForProject(project, parsed.mediaSegment, parsed.lang, 'url')
          : null

        setActiveView('projects')
        setLangDirect(parsed.lang)
        setPinnedSlug(parsed.slug)
        latestActiveSlugRef.current = parsed.slug
        writeStoredActiveProject(parsed.slug)
        setExternalSelectRequest({
          slug: parsed.slug,
          token,
          focusAndScrollTop: true,
        })

        if (resolved) {
          setActiveMedia(resolved.modalItem)
        } else {
          setActiveMedia(null)
          window.history.replaceState(null, '', `/${parsed.lang}/${parsed.slug}`)
        }
        return
      }

      if (parsed.kind === 'project') {
        setActiveMedia(null)
        setActiveView('projects')
        setLangDirect(parsed.lang)
        setPinnedSlug(parsed.slug)
        latestActiveSlugRef.current = parsed.slug
        writeStoredActiveProject(parsed.slug)
        setExternalSelectRequest({
          slug: parsed.slug,
          token,
          focusAndScrollTop: true,
        })
        return
      }

      if (parsed.kind === 'lang_only') {
        setActiveMedia(null)
        setLangDirect(parsed.lang)
        setPinnedSlug(null)
        return
      }

      if (parsed.kind === 'invalid') {
        window.history.replaceState(null, '', '/')
      }

      setActiveMedia(null)
      setLangDirect(readStoredLang('he'))
      setPinnedSlug(null)
      const storedSlug = readStoredActiveProject(validSlugs)
      if (storedSlug) {
        latestActiveSlugRef.current = storedSlug
        setExternalSelectRequest({
          slug: storedSlug,
          token,
          focusAndScrollTop: false,
        })
      }
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [setLangDirect, validSlugs])

  const handleOpenMediaFromUI = useCallback(
    (media: MediaModalItem) => {
      setActiveMedia({ ...media, openSource: 'click' })
      const slug = latestActiveSlugRef.current
      if (slug) {
        const canonical = getCanonicalMediaSegment(media)
        window.history.pushState(null, '', `/${lang}/${slug}/${canonical}`)
      }
    },
    [lang],
  )

  const handleCloseMedia = useCallback(() => {
    setActiveMedia(null)
    const parsed = parseCleanRoute(window.location.pathname, validSlugs)
    if (parsed.kind === 'media') {
      const slug = latestActiveSlugRef.current || parsed.slug
      window.history.pushState(null, '', `/${lang}/${slug}`)
    }
  }, [lang, validSlugs])

  const handleSelectView = (nextView: ViewMode) => {
    if (nextView === activeView) return
    setActiveView(nextView)
  }

  const handleToggleLang = useCallback(() => {
    const nextLang = toggleLang()
    const activeSlug = latestActiveSlugRef.current

    if (activeMedia !== null && activeSlug) {
      const canonical = getCanonicalMediaSegment(activeMedia)
      const nextProjects = loadProjectsForLang(nextLang)
      const nextProject = nextProjects.find((p) => p.slug === activeSlug)
      if (nextProject) {
        const resolved = resolveMediaForProject(
          nextProject,
          canonical,
          nextLang,
          activeMedia.openSource ?? 'click',
        )
        if (resolved) {
          setActiveMedia(resolved.modalItem)
        }
      }
      window.history.replaceState(null, '', `/${nextLang}/${activeSlug}/${canonical}`)
      return
    }

    const hasSlug = hasProjectSlugInPath(window.location.pathname, validSlugs)
    if (hasSlug && activeSlug) {
      window.history.replaceState(null, '', `/${nextLang}/${activeSlug}`)
    } else {
      window.history.replaceState(null, '', `/${nextLang}`)
    }
  }, [activeMedia, toggleLang, validSlugs])

  const handleUserSelectProject = useCallback(
    (slug: string) => {
      latestActiveSlugRef.current = slug
      writeStoredActiveProject(slug)
      window.history.pushState(null, '', `/${lang}/${slug}`)
    },
    [lang],
  )

  const handleActiveSlugChange = useCallback((slug: string) => {
    latestActiveSlugRef.current = slug
    writeStoredActiveProject(slug)
  }, [])

  return (
    <>
      <div
        dir={dir}
        lang={lang}
        data-testid="app-shell"
        aria-hidden={isMediaOpen || undefined}
        inert={isMediaOpen || undefined}
        className={`app-shell-root min-h-screen bg-page-light px-4 pb-16 text-slate-900 transition-colors duration-300 sm:px-6 lg:pb-8 dark:bg-page-dark dark:text-slate-200 ${
          isMediaOpen ? 'invisible pointer-events-none select-none' : ''
        }`}
      >
        <Hero
          lang={lang}
          theme={theme}
          activeView={activeView}
          onToggleLang={handleToggleLang}
          onToggleTheme={toggleTheme}
          onSelectView={handleSelectView}
        />

        <main className="mx-auto w-full max-w-5xl lg:max-w-[var(--layout-max-width)]">
          <AnimatePresence mode="wait">
            {activeView === 'projects' && (
              <motion.div
                key="projects"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="pt-4 lg:pt-5"
              >
                <ProjectStage
                  lang={lang}
                  isModalOpen={isMediaOpen}
                  pinnedSlug={pinnedSlug}
                  initialActiveSlug={initialRoute.initialProjectSlug}
                  externalSelectRequest={externalSelectRequest}
                  onUserSelectProject={handleUserSelectProject}
                  onActiveSlugChange={handleActiveSlugChange}
                  onOpenMedia={handleOpenMediaFromUI}
                />
              </motion.div>
            )}

            {activeView === 'cv' && (
              <motion.div
                key="cv"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="pt-6"
              >
                <InteractiveCV lang={lang} onClose={() => handleSelectView('projects')} />
              </motion.div>
            )}

            {activeView === 'contact' && (
              <motion.div
                key="contact"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="pt-6"
              >
                <ContactView lang={lang} onClose={() => handleSelectView('projects')} />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <footer className="mx-auto mt-16 w-full max-w-5xl space-y-5 pt-4 pb-8">
          <p className="text-base leading-relaxed text-slate-700 md:text-[17px] dark:text-slate-400">
            {heroT.background}
          </p>

          <TechTagList items={FOOTER_TECH_STACK} ariaLabel={footerT.techAriaLabel} />
        </footer>
      </div>

      <MediaModalViewer lang={lang} media={activeMedia} onClose={handleCloseMedia} />
    </>
  )
}

export default App
