import { motion } from 'framer-motion'
import { FileText, Languages, Layers, Mail, Moon, Sun } from 'lucide-react'
import { useState } from 'react'
import type { ThemeMode } from '../hooks/useTheme'
import { TRANSLATIONS, type Lang } from '../config/translations'
import { UI_CLASSES } from '../config/ui-dynamic-style'

export type ViewMode = 'projects' | 'cv' | 'contact'

interface NavbarProps {
  lang: Lang
  theme: ThemeMode
  activeView: ViewMode
  onToggleLang: () => void
  onToggleTheme: () => void
  onSelectView: (view: ViewMode) => void
}

/**
 * Compact top navbar with clickable brand returning to projects, view toggles, language switch, and theme switch.
 */
export function Navbar({
  lang,
  theme,
  activeView,
  onToggleLang,
  onToggleTheme,
  onSelectView,
}: NavbarProps) {
  const t = TRANSLATIONS[lang].hero
  const [avatarFailed, setAvatarFailed] = useState(false)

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
      className="hero-header relative z-40 -mx-4 border-b border-border-light bg-surface-light px-4 transition-colors duration-300 sm:-mx-6 sm:px-6 dark:border-border-dark dark:bg-page-dark"
    >
      <div className="hero-inner mx-auto flex w-full max-w-5xl flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={() => onSelectView('projects')}
          className="group flex cursor-pointer items-center gap-3 text-start focus:outline-none"
        >
          <span
            data-testid="navbar-avatar"
            className="hero-avatar flex aspect-square h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-sky-400/60 bg-[#0B1220] shadow-sm transition-colors group-hover:border-sky-400 dark:border-sky-400/60 dark:group-hover:border-cyan-300"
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
                src="/avatar.webp"
                alt={t.name}
                width={40}
                height={40}
                loading="eager"
                decoding="async"
                onError={() => setAvatarFailed(true)}
                data-testid="navbar-avatar-img"
                className="block h-full w-full object-cover"
              />
            )}
          </span>

          <div className="min-w-0">
            <h1 className="hero-title text-xl font-bold tracking-tight text-slate-900 transition-colors group-hover:text-sky-700 sm:text-2xl dark:text-slate-200 dark:group-hover:text-sky-400">
              {t.name}
            </h1>
            <p className="hero-subtitle mt-0.5 text-sm font-medium text-slate-700 sm:text-[15px] dark:text-slate-400">
              {t.role}
            </p>
          </div>
        </button>

        <nav aria-label="Primary actions" className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleLang}
            aria-label={lang === 'he' ? 'Switch language to English' : 'החלף שפה לעברית'}
            className={`${UI_CLASSES.btnSecondary} px-3.5 py-2 text-xs sm:text-sm`}
          >
            <Languages className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            <span>{t.langSwitchLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectView(cvButtonTarget)}
            className={`${UI_CLASSES.btnPrimary} px-3.5 py-2 text-xs sm:text-sm`}
          >
            <CvIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{cvButtonLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectView(contactButtonTarget)}
            className={`${UI_CLASSES.btnSecondary} px-3.5 py-2 text-xs sm:text-sm`}
          >
            <ContactIcon className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            <span>{contactButtonLabel}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={themeLabel}
            title={themeLabel}
            className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-border-dark bg-surface-dark p-2 text-sky-300 transition-colors hover:border-sky-500/60 hover:bg-surface-dark-hover hover:text-sky-200 dark:border-border-light dark:bg-surface-light dark:text-slate-900 dark:hover:border-slate-500 dark:hover:bg-surface-light-hover dark:hover:text-sky-700"
          >
            <ThemeIcon className="h-4 w-4" aria-hidden="true" />
          </button>
        </nav>
      </div>
    </motion.header>
  )
}
