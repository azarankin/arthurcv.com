import { motion } from 'framer-motion'
import { ArrowUpRight, Briefcase, Check, Copy, FolderGit2, Mail, MapPin } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { TRANSLATIONS, type Lang } from '../i18n/translations'

interface ContactViewProps {
  lang: Lang
}

/**
 * Dedicated bilingual contact card with dark/light parity, email copy, and profile links.
 */
export function ContactView({ lang }: ContactViewProps) {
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
      className="space-y-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800/80 dark:bg-zinc-900/40 dark:shadow-none"
    >
      <div className="space-y-2 border-b border-zinc-200 pb-6 dark:border-zinc-800/80">
        <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">
          {t.eyebrow}
        </p>
        <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          {t.heading}
        </h2>
        <p className="text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
          {t.subtitle}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50/80 p-5 dark:border-zinc-800/80 dark:bg-zinc-950/60">
          <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400">
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span className="font-mono text-xs uppercase tracking-wider">{t.emailLabel}</span>
          </div>

          <p dir="ltr" className="font-mono text-sm font-medium text-zinc-900 dark:text-zinc-100">
            {t.emailAddress}
          </p>

          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-medium text-zinc-800 transition-colors hover:border-zinc-400 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-500 dark:hover:bg-zinc-800"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-zinc-600 dark:text-zinc-300" aria-hidden="true" />
            )}
            <span>{copied ? t.emailCopied : t.copyEmail}</span>
          </button>
        </div>

        <div className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50/80 p-5 dark:border-zinc-800/80 dark:bg-zinc-950/60">
          <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400">
            <MapPin className="h-4 w-4" aria-hidden="true" />
            <span className="font-mono text-xs uppercase tracking-wider">
              {t.locationLabel}
            </span>
          </div>

          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            {t.locationValue}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">
          {t.profilesLabel}
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href="https://www.linkedin.com/in/arthur-zarankin"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-900 bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:border-zinc-200 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
          >
            <Briefcase className="h-4 w-4" aria-hidden="true" />
            <span>{heroT.linkedin}</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-zinc-300 dark:text-zinc-700" aria-hidden="true" />
          </a>

          <a
            href="https://github.com/azarankin"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition-colors hover:border-zinc-300 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:bg-zinc-800/80"
          >
            <FolderGit2 className="h-4 w-4" aria-hidden="true" />
            <span>{heroT.github}</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
          </a>
        </div>
      </div>
    </motion.section>
  )
}
