import { motion } from 'framer-motion'
import { FileText, Languages, Layers, Mail, Moon, Sun } from 'lucide-react'
import { useState } from 'react'
import type { ThemeMode } from '../hooks/useTheme'
import { TRANSLATIONS, type Lang } from '../i18n/translations'
import { UI_CLASSES } from '../styles/ui'

export type ViewMode = 'projects' | 'cv' | 'contact'

interface HeroProps {
  lang: Lang
  theme: ThemeMode
  activeView: ViewMode
  disableTabStop?: boolean
  onToggleLang: () => void
  onToggleTheme: () => void
  onSelectView: (view: ViewMode) => void
}

/**
 * Compact top navbar with clickable brand returning to projects, view toggles, language switch, and theme switch.
 */
export function Hero({
  lang,
  theme,
  activeView,
  disableTabStop = false,
  onToggleLang,
  onToggleTheme,
  onSelectView,
}: HeroProps) {
  const t = TRANSLATIONS[lang].hero
  const [avatarFailed, setAvatarFailed] = useState(false)
  const navTabIndex = disableTabStop ? -1 : undefined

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
      initial={{ opacity: 0, filter: 'blur(8px)', y: -4 }}
      animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="relative z-40 -mx-4 border-b border-sky-200/80 bg-white px-4 transition-colors duration-300 sm:-mx-6 sm:px-6 dark:border-sky-900/50 dark:bg-[#0B1220]"
    >
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          tabIndex={navTabIndex}
          onClick={() => onSelectView('projects')}
          className="group flex cursor-pointer items-center gap-3 text-start focus:outline-none"
        >
          <span
            data-testid="navbar-avatar"
            className="flex aspect-square h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-sky-400/60 bg-[#0B1220] shadow-sm transition-colors group-hover:border-sky-400 dark:border-sky-400/60 dark:group-hover:border-cyan-300"
          >
            {avatarFailed ? (
              <svg
                viewBox="0 0 40 40"
                className="h-full w-full"
                role="img"
                aria-label="AZ"
                data-testid="navbar-avatar-fallback"
              >
                <rect width="40" height="40" fill="#0B1220" />
                <text
                  x="20"
                  y="25"
                  textAnchor="middle"
                  fill="#38BDF8"
                  fontFamily="ui-monospace, SFMono-Regular, monospace"
                  fontSize="15"
                  fontWeight="700"
                >
                  AZ
                </text>
              </svg>
            ) : (
              <img
                src="/avatar.png"
                alt={t.name}
                width={40}
                height={40}
                decoding="async"
                onError={() => setAvatarFailed(true)}
                data-testid="navbar-avatar-img"
                className="block h-full w-full object-cover"
              />
            )}
          </span>

          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-slate-900 transition-colors group-hover:text-sky-700 sm:text-2xl dark:text-slate-100 dark:group-hover:text-sky-400">
              {t.name}
            </h1>
            <p className="mt-0.5 text-sm font-medium text-slate-600 sm:text-[15px] dark:text-sky-200/75">
              {t.role}
            </p>
          </div>
        </button>

        <nav aria-label="Primary actions" className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            tabIndex={navTabIndex}
            onClick={onToggleLang}
            aria-label={lang === 'he' ? 'Switch language to English' : 'החלף שפה לעברית'}
            className={`${UI_CLASSES.btnSecondary} px-3.5 py-2 text-xs sm:text-sm`}
          >
            <Languages className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            <span>{t.langSwitchLabel}</span>
          </button>

          <button
            type="button"
            tabIndex={navTabIndex}
            onClick={() => onSelectView(cvButtonTarget)}
            className={`${UI_CLASSES.btnPrimary} px-3.5 py-2 text-xs sm:text-sm`}
          >
            <CvIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{cvButtonLabel}</span>
          </button>

          <button
            type="button"
            tabIndex={navTabIndex}
            onClick={() => onSelectView(contactButtonTarget)}
            className={`${UI_CLASSES.btnSecondary} px-3.5 py-2 text-xs sm:text-sm`}
          >
            <ContactIcon className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            <span>{contactButtonLabel}</span>
          </button>

          <button
            type="button"
            tabIndex={navTabIndex}
            onClick={onToggleTheme}
            aria-label={themeLabel}
            title={themeLabel}
            className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-sky-200/80 bg-white p-2 text-slate-700 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 dark:border-sky-900/60 dark:bg-[#111B2E] dark:text-sky-300 dark:hover:border-sky-700 dark:hover:bg-[#15233C] dark:hover:text-sky-200"
          >
            <ThemeIcon className="h-4 w-4" aria-hidden="true" />
          </button>
        </nav>
      </div>
    </motion.header>
  )
}
