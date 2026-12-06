import { motion } from 'framer-motion'
import { Briefcase, Cpu, FileDown, GraduationCap, Layers } from 'lucide-react'
import { TRANSLATIONS, type Lang } from '../i18n/translations'

interface InteractiveCVProps {
  lang: Lang
}

/**
 * Localized Interactive CV view with dark/light parity.
 */
export function InteractiveCV({ lang }: InteractiveCVProps) {
  const t = TRANSLATIONS[lang].cv

  return (
    <motion.section
      aria-label={t.ariaLabel}
      initial={{ opacity: 0, filter: 'blur(10px)', y: 8 }}
      animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
      exit={{ opacity: 0, filter: 'blur(8px)', y: -4 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="space-y-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800/80 dark:bg-zinc-900/40 dark:shadow-none"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-6 dark:border-zinc-800/80">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">
            {t.eyebrow}
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            {t.personName}
          </h2>
        </div>

        <a
          href="/Arthur_Zarankin_CV.pdf"
          download="Arthur_Zarankin_CV.pdf"
          className="inline-flex items-center gap-2 rounded-lg border border-zinc-900 bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:border-zinc-200 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
        >
          <FileDown className="h-4 w-4" aria-hidden="true" />
          <span>{t.downloadPdf}</span>
        </a>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-200">
          <Briefcase className="h-4 w-4 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
          <h3 className="font-mono text-xs uppercase tracking-widest text-zinc-600 dark:text-zinc-400">
            {t.experienceHeading}
          </h3>
        </div>

        <article className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50/80 p-5 dark:border-zinc-800/80 dark:bg-zinc-950/60">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              {t.experienceRole}
            </h4>
            <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
              {t.experienceCompany}
            </span>
          </div>

          <ul className="list-disc space-y-2 ps-5 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
            {t.experienceBullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
        </article>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-200">
          <GraduationCap
            className="h-4 w-4 text-zinc-500 dark:text-zinc-400"
            aria-hidden="true"
          />
          <h3 className="font-mono text-xs uppercase tracking-widest text-zinc-600 dark:text-zinc-400">
            {t.educationHeading}
          </h3>
        </div>

        <article className="rounded-xl border border-zinc-200 bg-zinc-50/80 p-5 dark:border-zinc-800/80 dark:bg-zinc-950/60">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              {t.educationDegree}
            </h4>
          </div>
        </article>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-200">
          <Layers className="h-4 w-4 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
          <h3 className="font-mono text-xs uppercase tracking-widest text-zinc-600 dark:text-zinc-400">
            {t.coreStackHeading}
          </h3>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {t.stackCategories.map((category) => (
            <div
              key={category.title}
              className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50/80 p-4 dark:border-zinc-800/80 dark:bg-zinc-950/60"
            >
              <div className="flex items-center gap-2">
                <Cpu className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
                <h4 className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  {category.title}
                </h4>
              </div>
              <ul className="flex flex-wrap gap-1.5">
                {category.items.map((item) => (
                  <li
                    key={item}
                    dir="ltr"
                    className="rounded-full border border-zinc-200 bg-white px-2.5 py-0.5 font-mono text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-300"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </motion.section>
  )
}
