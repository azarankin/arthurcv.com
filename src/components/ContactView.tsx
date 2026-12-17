import { motion } from 'framer-motion'
import { Check, Copy, FolderGit2, Mail, Phone } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { PROFILE_LINKS } from '../config/site'
import { TRANSLATIONS, type Lang } from '../config/translations'
import { UI_CLASSES } from '../config/ui-dynamic-style'
import { LinkedInIcon } from './LinkedInIcon'
import { ExternalLinkButton, SubViewHeader } from './shared/UiPrimitives'

interface ContactViewProps {
  lang: Lang
  onClose: () => void
}

/**
 * Dedicated bilingual contact card with email, phone, LinkedIn, and GitHub.
 */
export function ContactView({ lang, onClose }: ContactViewProps) {
  const t = TRANSLATIONS[lang].contactView
  const heroT = TRANSLATIONS[lang].hero
  const [copied, setCopied] = useState(false)
  const copyTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(t.emailAddress)
      setCopied(true)
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false)
      }, 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <motion.section
      aria-label={t.ariaLabel}
      initial={{ opacity: 0, filter: 'blur(10px)', y: 8 }}
      animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
      exit={{ opacity: 0, filter: 'blur(8px)', y: -4 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className={UI_CLASSES.sectionCard}
    >
      <div className="space-y-2 border-b border-sky-200/80 pb-6 dark:border-sky-900/50">
        <SubViewHeader
          title={t.eyebrow}
          closeLabel={heroT.backToProjects}
          onClose={onClose}
          titleTestId="contact-page-title"
          closeTestId="contact-close-btn"
        />

        <p className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl dark:text-slate-100">
          {t.heading}
        </p>
        <p className="text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          {t.subtitle}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className={`space-y-3 ${UI_CLASSES.subCard}`}>
          <div className="flex items-center gap-2 text-sky-700 dark:text-sky-400">
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span className="font-mono text-xs uppercase tracking-wider">{t.emailLabel}</span>
          </div>

          <a
            href={`mailto:${t.emailAddress}`}
            dir="ltr"
            className="block truncate font-mono text-sm font-medium text-slate-900 hover:text-sky-700 dark:text-slate-100 dark:hover:text-sky-300"
          >
            {t.emailAddress}
          </a>

          <button
            type="button"
            onClick={handleCopyEmail}
            className={`${UI_CLASSES.btnSecondary} px-3.5 py-2 text-xs`}
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            )}
            <span className={copied ? 'text-emerald-700 dark:text-emerald-400' : ''}>
              {copied ? t.emailCopied : t.copyEmail}
            </span>
          </button>
        </div>

        <div className={`space-y-3 ${UI_CLASSES.subCard}`}>
          <div className="flex items-center gap-2 text-sky-700 dark:text-sky-400">
            <Phone className="h-4 w-4" aria-hidden="true" />
            <span className="font-mono text-xs uppercase tracking-wider">{t.phoneLabel}</span>
          </div>

          <a
            href={PROFILE_LINKS.phoneHref}
            dir="ltr"
            className="block font-mono text-sm font-medium text-slate-900 hover:text-sky-700 dark:text-slate-100 dark:hover:text-sky-300"
          >
            {t.phoneDisplay}
          </a>

          <p dir="ltr" className="font-mono text-xs text-slate-500 dark:text-slate-400">
            {t.phoneIntl}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <p className="font-mono text-xs uppercase tracking-widest text-sky-700 dark:text-sky-400">
          {t.profilesLabel}
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <ExternalLinkButton
            href={PROFILE_LINKS.linkedin}
            label={heroT.linkedin}
            icon={<LinkedInIcon className="h-4 w-4" />}
            variant="primary"
          />

          <ExternalLinkButton
            href={PROFILE_LINKS.github}
            label={heroT.github}
            icon={<FolderGit2 className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />}
          />
        </div>
      </div>
    </motion.section>
  )
}
