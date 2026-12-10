import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useState } from 'react'
import { ContactView } from './components/ContactView'
import { Hero, type ViewMode } from './components/Hero'
import { InteractiveCV } from './components/InteractiveCV'
import { MediaModalViewer, type MediaModalItem } from './components/MediaModalViewer'
import { ProjectStage } from './components/ProjectStage'
import { TechTagList } from './components/shared/UiPrimitives'
import { FOOTER_TECH_STACK } from './config/site'
import { useIsDesktop } from './hooks/useIsDesktop'
import { useLanguage } from './hooks/useLanguage'
import { useTheme } from './hooks/useTheme'
import { TRANSLATIONS } from './i18n/translations'

function App() {
  const { lang, dir, toggleLang } = useLanguage()
  const { theme, toggleTheme } = useTheme()
  const isDesktop = useIsDesktop()
  const [activeView, setActiveView] = useState<ViewMode>('projects')
  const [activeMedia, setActiveMedia] = useState<MediaModalItem | null>(null)

  const heroT = TRANSLATIONS[lang].hero
  const footerT = TRANSLATIONS[lang].footer
  const isMediaOpen = activeMedia !== null

  const handleCloseMedia = useCallback(() => {
    setActiveMedia(null)
  }, [])

  const handleSelectView = (nextView: ViewMode) => {
    if (nextView === activeView) return
    setActiveView(nextView)
  }

  return (
    <>
      <div
        dir={dir}
        lang={lang}
        data-testid="app-shell"
        aria-hidden={isMediaOpen || undefined}
        inert={isMediaOpen || undefined}
        className={`min-h-screen bg-[#F0F6FC] px-4 pb-16 text-slate-900 transition-colors duration-300 sm:px-6 lg:pb-8 dark:bg-[#0B1220] dark:text-slate-100 ${
          isMediaOpen ? 'invisible pointer-events-none select-none' : ''
        }`}
      >
        <Hero
          lang={lang}
          theme={theme}
          activeView={activeView}
          disableTabStop={isDesktop && activeView === 'projects' && !isMediaOpen}
          onToggleLang={toggleLang}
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
                className="lg:pt-5"
              >
                <ProjectStage
                  lang={lang}
                  isModalOpen={isMediaOpen}
                  onOpenMedia={setActiveMedia}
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
          <p className="text-base leading-relaxed text-slate-600 md:text-[17px] dark:text-slate-400">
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
