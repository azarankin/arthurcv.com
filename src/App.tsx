import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Briefcase, FileDown, FolderGit2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { ContactView } from './components/ContactView'
import { Hero, type ViewMode } from './components/Hero'
import { InteractiveCV } from './components/InteractiveCV'
import { ProjectStage } from './components/ProjectStage'
import { FOOTER_TECH_STACK, PROFILE_LINKS } from './config/site'
import { useTheme } from './hooks/useTheme'
import { TRANSLATIONS, type Lang } from './i18n/translations'
import { UI_CLASSES } from './styles/ui'

function App() {
  const [lang, setLang] = useState<Lang>('he')
  const { theme, toggleTheme } = useTheme()
  const [activeView, setActiveView] = useState<ViewMode>('projects')
  const stageRef = useRef<HTMLElement | null>(null)

  const dir = lang === 'he' ? 'rtl' : 'ltr'
  const heroT = TRANSLATIONS[lang].hero
  const footerT = TRANSLATIONS[lang].footer

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = dir
  }, [lang, dir])

  const handleToggleLang = () => {
    setLang((prev) => (prev === 'he' ? 'en' : 'he'))
  }

  const handleSelectView = (nextView: ViewMode) => {
    if (nextView === activeView) return
    setActiveView(nextView)
    stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const footerActions = [
    {
      label: heroT.github,
      href: PROFILE_LINKS.github,
      icon: FolderGit2,
      external: true,
      download: false,
      primary: false,
    },
    {
      label: heroT.linkedin,
      href: PROFILE_LINKS.linkedin,
      icon: Briefcase,
      external: true,
      download: false,
      primary: false,
    },
    {
      label: heroT.downloadCv,
      href: PROFILE_LINKS.cvPdf,
      icon: FileDown,
      external: false,
      download: true,
      primary: true,
    },
  ]

  return (
    <div
      dir={dir}
      lang={lang}
      className="min-h-screen bg-zinc-50 text-zinc-900 transition-colors duration-300 dark:bg-[#09090b] dark:text-[#f4f4f5] px-4 pb-16 sm:px-6"
    >
      <Hero
        lang={lang}
        theme={theme}
        activeView={activeView}
        onToggleLang={handleToggleLang}
        onToggleTheme={toggleTheme}
        onSelectView={handleSelectView}
      />

      <main ref={stageRef} className="mx-auto w-full max-w-4xl scroll-mt-6">
        <AnimatePresence mode="wait">
          {activeView === 'projects' && (
            <motion.div
              key="projects"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <ProjectStage lang={lang} />
            </motion.div>
          )}

          {activeView === 'cv' && (
            <motion.div
              key="cv"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <InteractiveCV lang={lang} />
            </motion.div>
          )}

          {activeView === 'contact' && (
            <motion.div
              key="contact"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <ContactView lang={lang} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="mx-auto mt-16 w-full max-w-4xl space-y-6 pt-4 pb-8">
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
            {heroT.background}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            {footerActions.map((action) => {
              const Icon = action.icon

              return (
                <a
                  key={action.label}
                  href={action.href}
                  target={action.external ? '_blank' : undefined}
                  rel={action.external ? 'noopener noreferrer' : undefined}
                  download={action.download ? PROFILE_LINKS.cvFileName : undefined}
                  className={action.primary ? UI_CLASSES.btnPrimary : UI_CLASSES.btnSecondary}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{action.label}</span>
                  {action.external && (
                    <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                  )}
                </a>
              )
            })}
          </div>
        </div>

        <ul aria-label={footerT.techAriaLabel} className="flex flex-wrap gap-2">
          {FOOTER_TECH_STACK.map((tech) => (
            <li key={tech} dir="ltr" className={UI_CLASSES.pill}>
              {tech}
            </li>
          ))}
        </ul>
      </footer>
    </div>
  )
}

export default App
