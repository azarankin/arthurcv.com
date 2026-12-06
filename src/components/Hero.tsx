import { motion } from 'framer-motion'
import { FileText, Languages, Layers, Mail, Moon, Sun } from 'lucide-react'
import { TRANSLATIONS, type Lang } from '../i18n/translations'

export type ViewMode = 'projects' | 'cv' | 'contact'
export type ThemeMode = 'dark' | 'light'

interface HeroProps {
  lang: Lang
  theme: ThemeMode
  activeView: ViewMode
  onToggleLang: () => void
  onToggleTheme: () => void
  onSelectView: (view: ViewMode) => void
}

/**
 * Hero header with title, positioning subtitle, view navigation buttons, and theme toggle.
 */
export function Hero({
  lang,
  theme,
  activeView,
  onToggleLang,
  onToggleTheme,
  onSelectView,
}: HeroProps) {
  const t = TRANSLATIONS[lang].hero

  const isCvActive = activeView === 'cv'
  const isContactActive = activeView === 'contact'

  const cvButtonLabel = isCvActive ? t.switchToProjects : t.switchToCv
  const cvButtonTarget: ViewMode = isCvActive ? 'projects' : 'cv'
  const CvIcon = isCvActive ? Layers : FileText

  const contactButtonLabel = isContactActive ? t.switchToProjects : t.contact
  const contactButtonTarget: ViewMode = isContactActive ? 'projects' : 'contact'
  const ContactIcon = isContactActive ? Layers : Mail

  const themeLabel = theme === 'dark' ? t.switchToLight : t.switchToDark
  const ThemeIcon = theme === 'dark' ? Sun : Moon

  return (
    <motion.header
      initial={{ opacity: 0, filter: 'blur(12px)', y: 8 }}
      animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
      transition={{ duration: 0.65, ease: 'easeOut' }}
      className="mx-auto w-full max-w-4xl pt-10 pb-8 sm:pt-14 sm:pb-10"
    >
      <div className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-5xl">
          {t.name}
        </h1>

        <p className="text-lg font-medium text-zinc-600 dark:text-zinc-300 sm:text-xl">
          {t.role}
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onToggleLang}
          aria-label={lang === 'he' ? 'Switch language to English' : 'החלף שפה לעברית'}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition-colors hover:border-zinc-400 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-500 dark:hover:bg-zinc-800"
        >
          <Languages className="h-4 w-4 text-zinc-600 dark:text-zinc-300" aria-hidden="true" />
          <span>{t.langSwitchLabel}</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectView(cvButtonTarget)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-900 bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:border-zinc-200 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
        >
          <CvIcon className="h-4 w-4" aria-hidden="true" />
          <span>{cvButtonLabel}</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectView(contactButtonTarget)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition-colors hover:border-zinc-300 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:bg-zinc-800/80"
        >
          <ContactIcon className="h-4 w-4 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
          <span>{contactButtonLabel}</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={themeLabel}
          title={themeLabel}
          className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-zinc-200 bg-white p-2.5 text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-white"
        >
          <ThemeIcon className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </motion.header>
  )
}
