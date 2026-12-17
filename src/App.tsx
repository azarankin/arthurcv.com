import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ContactView } from './components/ContactView'
import { Navbar, type ViewMode } from './components/Navbar'
import { InteractiveCV } from './components/InteractiveCV'
import { MediaModalViewer, type MediaModalItem } from './components/MediaModalViewer'
import { ProjectStage, type ExternalProjectSelectRequest } from './components/ProjectStage'
import { TechTagList } from './components/shared/UiPrimitives'
import { FOOTER_TECH_STACK } from './config/site'
import { useLanguage } from './hooks/useLanguage'
import { getAllProjectSlugs, loadProjectsForLang } from './hooks/useProjects'
import { useTheme } from './hooks/useTheme'
import { TRANSLATIONS, type Lang } from './config/translations'
import {
  getCanonicalMediaSegment,
  hasProjectSlugInPath,
  parseCleanRoute,
  readStoredActiveProject,
  readStoredLang,
  resolveMediaForProject,
  resolveSecondaryVideoModalItem,
  writeStoredActiveProject,
  writeStoredLang,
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

  const lowerPathname = window.location.pathname.toLowerCase()
  const parsed = parseCleanRoute(lowerPathname, validSlugs)

  // עדיפות 1: שפה מפורשת מה-URL; ללא קידומת שפה — הפניה מיידית ל-/${storedLang}${pathname}
  if (parsed.kind === 'media') {
    const effectiveLang = parsed.hasExplicitLang ? parsed.lang : readStoredLang('he')
    const unprefixedSuffix = lowerPathname.startsWith('/') ? lowerPathname : `/${lowerPathname}`
    const prefixRedirectUrl = !parsed.hasExplicitLang
      ? `/${effectiveLang}${unprefixedSuffix}${window.location.search}${window.location.hash}`
      : null

    const projects = loadProjectsForLang(effectiveLang)
    const project = projects.find((p) => p.slug === parsed.slug)
    const secondary = project
      ? resolveSecondaryVideoModalItem(project, parsed.mediaSegment, effectiveLang, 'url')
      : null

    if (secondary) {
      return {
        initialLang: effectiveLang,
        initialPinnedSlug: parsed.slug,
        initialProjectSlug: parsed.slug,
        initialMedia: secondary.modalItem,
        normalizeUrlTo: prefixRedirectUrl,
      }
    }

    const resolved = project
      ? resolveMediaForProject(
          project,
          parsed.mediaSegment,
          effectiveLang,
          'url',
          parsed.explicitPdfLang,
        )
      : null

    return {
      initialLang: effectiveLang,
      initialPinnedSlug: parsed.slug,
      initialProjectSlug: parsed.slug,
      initialMedia: resolved ? resolved.modalItem : null,
      normalizeUrlTo: resolved ? prefixRedirectUrl : `/${effectiveLang}/${parsed.slug}`,
    }
  }

  if (parsed.kind === 'project') {
    const effectiveLang = parsed.hasExplicitLang ? parsed.lang : readStoredLang('he')
    const unprefixedSuffix = lowerPathname.startsWith('/') ? lowerPathname : `/${lowerPathname}`
    return {
      initialLang: effectiveLang,
      initialPinnedSlug: parsed.slug,
      initialProjectSlug: parsed.slug,
      initialMedia: null,
      normalizeUrlTo: parsed.hasExplicitLang
        ? null
        : `/${effectiveLang}${unprefixedSuffix}${window.location.search}${window.location.hash}`,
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

  // עדיפות 3: ברירת מחדל מ-localStorage רק ב-`/` כשאין קידומת שפה ב-URL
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

  const { lang, dir, setLangDirect } = useLanguage(initialRoute.initialLang)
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

  // מעקב גלובלי אחר לחיצות פנימיות על קישורים כדי לאפשר autoplay בסרטונים מכל לחיצה בתוך האתר
  useEffect(() => {
    const handleDocumentClick = (event: MouseEvent) => {
      const target = event.target as Element | null
      const anchor = target?.closest('a[href]')
      if (!(anchor instanceof HTMLAnchorElement)) return
      if (anchor.target === '_blank' || anchor.hasAttribute('download')) return

      try {
        const linkUrl = new URL(anchor.href, window.location.origin)
        if (linkUrl.origin !== window.location.origin) return
        const parsed = parseCleanRoute(linkUrl.pathname, validSlugs)
        if (parsed.kind === 'media') {
          window.sessionStorage.setItem('allowVideoAutoplay', '1')
        }
      } catch {
        // Ignore invalid URL or storage access restrictions
      }
    }

    document.addEventListener('click', handleDocumentClick, { capture: true })
    return () => document.removeEventListener('click', handleDocumentClick, { capture: true })
  }, [validSlugs])

  // סנכרון דו-כיווני עם היסטוריית הדפדפן (Back/Forward)
  useEffect(() => {
    const handlePopState = () => {
      const lowerPathname = window.location.pathname.toLowerCase()
      if (window.location.pathname !== lowerPathname) {
        window.history.replaceState(
          null,
          '',
          `${lowerPathname}${window.location.search}${window.location.hash}`,
        )
      }
      const parsed = parseCleanRoute(lowerPathname, validSlugs)
      popstateTokenRef.current += 1
      const token = popstateTokenRef.current

      if (parsed.kind === 'media') {
        const effectiveLang = parsed.hasExplicitLang ? parsed.lang : readStoredLang('he')
        if (!parsed.hasExplicitLang) {
          const suffix = lowerPathname.startsWith('/') ? lowerPathname : `/${lowerPathname}`
          window.history.replaceState(
            null,
            '',
            `/${effectiveLang}${suffix}${window.location.search}${window.location.hash}`,
          )
        }
        const projects = loadProjectsForLang(effectiveLang)
        const project = projects.find((p) => p.slug === parsed.slug)
        const secondary = project
          ? resolveSecondaryVideoModalItem(project, parsed.mediaSegment, effectiveLang, 'url')
          : null

        setActiveView('projects')
        setLangDirect(effectiveLang)
        setPinnedSlug(parsed.slug)
        latestActiveSlugRef.current = parsed.slug
        writeStoredActiveProject(parsed.slug)
        setExternalSelectRequest({
          slug: parsed.slug,
          token,
          focusAndScrollTop: true,
        })

        if (secondary) {
          setActiveMedia(secondary.modalItem)
          return
        }

        const resolved = project
          ? resolveMediaForProject(
              project,
              parsed.mediaSegment,
              effectiveLang,
              'url',
              parsed.explicitPdfLang,
            )
          : null

        if (resolved) {
          setActiveMedia(resolved.modalItem)
        } else {
          setActiveMedia(null)
          window.history.replaceState(null, '', `/${effectiveLang}/${parsed.slug}`)
        }
        return
      }

      if (parsed.kind === 'project') {
        const effectiveLang = parsed.hasExplicitLang ? parsed.lang : readStoredLang('he')
        if (!parsed.hasExplicitLang) {
          const suffix = lowerPathname.startsWith('/') ? lowerPathname : `/${lowerPathname}`
          window.history.replaceState(
            null,
            '',
            `/${effectiveLang}${suffix}${window.location.search}${window.location.hash}`,
          )
        }
        setActiveMedia(null)
        setActiveView('projects')
        setLangDirect(effectiveLang)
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
      try {
        window.sessionStorage.setItem('allowVideoAutoplay', '1')
      } catch {
        // Ignore storage access restrictions
      }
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
    const nextLang: Lang = lang === 'he' ? 'en' : 'he'
    const activeSlug = latestActiveSlugRef.current

    // עדיפות 2: פעולת משתמש מפורשת מנווטת אל ה-URL התואם ומעדכנת את השפה וה-localStorage
    writeStoredLang(nextLang)
    setLangDirect(nextLang)

    if (activeMedia !== null && activeSlug) {
      const canonical = getCanonicalMediaSegment(activeMedia)
      const nextProjects = loadProjectsForLang(nextLang)
      const nextProject = nextProjects.find((p) => p.slug === activeSlug)
      if (nextProject) {
        if (activeMedia.type === 'youtube' && activeMedia.videoSlug) {
          const secondary = resolveSecondaryVideoModalItem(
            nextProject,
            activeMedia.videoSlug,
            nextLang,
            activeMedia.openSource ?? 'click',
          )
          if (secondary) {
            setActiveMedia(secondary.modalItem)
          }
        } else {
          const resolved = resolveMediaForProject(
            nextProject,
            canonical,
            nextLang,
            activeMedia.openSource ?? 'click',
            activeMedia.type === 'pdf' ? activeMedia.docLang : undefined,
          )
          if (resolved) {
            setActiveMedia(resolved.modalItem)
          }
        }
      }
      window.history.pushState(null, '', `/${nextLang}/${activeSlug}/${canonical}`)
      return
    }

    const hasSlug = hasProjectSlugInPath(window.location.pathname, validSlugs)
    if (hasSlug && activeSlug) {
      window.history.pushState(null, '', `/${nextLang}/${activeSlug}`)
    } else {
      window.history.pushState(null, '', `/${nextLang}`)
    }
  }, [activeMedia, lang, setLangDirect, validSlugs])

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
        <Navbar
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
